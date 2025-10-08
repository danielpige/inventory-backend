import { BaseRepository } from '../../common/repository/base.repository';
import { Injectable } from '@nestjs/common';
import { AppDataSource } from 'src/database/data-source';
import { Audit } from './entities/audit.entity';

@Injectable()
export class AuditRepository extends BaseRepository<Audit> {
  constructor() {
    super(Audit, AppDataSource.manager);
  }

  createQueryBuilderAliased(alias = 'audit') {
    return this.createQueryBuilder(alias);
  }
}
