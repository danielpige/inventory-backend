import { Module } from '@nestjs/common';
import { AuditSubscriber } from 'src/database/subscribers/audit.subscriber';
import { AuditRepository } from './audit.repository';
import { DatabaseModule } from 'src/database/database.module';
import { AuditsService } from './audits.service';
import { AuditsController } from './audits.controller';

@Module({
  imports: [DatabaseModule],
  controllers: [AuditsController],
  providers: [AuditSubscriber, AuditRepository, AuditsService],
  exports: [AuditsService, AuditRepository],
})
export class AuditsModule {}
