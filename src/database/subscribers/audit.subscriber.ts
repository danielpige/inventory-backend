import {
  EventSubscriber,
  EntitySubscriberInterface,
  InsertEvent,
  UpdateEvent,
  RemoveEvent,
} from 'typeorm';
import { Audit } from '../../modules/audits/entities/audit.entity';
import { AppDataSource } from '../data-source';
import { requestContext } from 'src/common/contexts/request-context';

@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface {
  private static isRegistered = false;

  constructor() {
    if (AppDataSource.isInitialized && !AuditSubscriber.isRegistered) {
      AppDataSource.subscribers.push(this);
      AuditSubscriber.isRegistered = true;
    }
  }

  listenTo() {
    return Object; // or return undefined to receive all events; we'll filter types later
  }

  async afterInsert(event: InsertEvent<any>) {
    if (event.entity?.constructor?.name === 'Audit') return;

    const userId = requestContext.get('userId');
    await this.saveAudit(
      event.manager,
      event.entity,
      event.metadata.name,
      'CREATE',
      null,
      event.entity,
      userId,
    );
  }

  async afterUpdate(event: UpdateEvent<any>) {
    if (event.entity?.constructor?.name === 'Audit') return;

    const userId = requestContext.get('userId');
    const before = event.databaseEntity;
    const after = event.entity;
    await this.saveAudit(
      event.manager,
      after,
      event.metadata.name,
      'UPDATE',
      before,
      after,
      userId,
    );
  }

  async afterRemove(event: RemoveEvent<any>) {
    if (event.entity?.constructor?.name === 'Audit') return;

    const userId = requestContext.get('userId');
    await this.saveAudit(
      event.manager,
      event.entity,
      event.metadata.name,
      'DELETE',
      event.entity,
      null,
      userId,
    );
  }

  private async saveAudit(
    manager: any,
    entity: any,
    name: string,
    action: string,
    before: any,
    after: any,
    userId?: string,
  ) {
    try {
      const repo = manager.getRepository(Audit);
      const audit = repo.create({
        entity: name,
        entityId: entity?.id?.toString?.() ?? '',
        action,
        before,
        after,
        userId,
      });
      await repo.save(audit);
    } catch (err) {
      // swallow audit errors (don't break main flow), but consider logging
      console.error('audit error', err);
    }
  }
}
