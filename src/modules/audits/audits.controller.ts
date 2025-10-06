import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { AuditsService } from './audits.service';

@Controller('audits')
export class AuditsController {
  constructor(private readonly auditsService: AuditsService) {}

  @Get()
  async findAll() {
    return this.auditsService.findAll();
  }

  @Get('search')
  async search(@Query('term') term: string) {
    return this.auditsService.search(term);
  }

  @Get('entity/:entity')
  async findByEntity(@Param('entity') entity: string) {
    return this.auditsService.findByEntity(entity);
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string) {
    return this.auditsService.findByUser(userId);
  }

  @Get(':id')
  async findById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.auditsService.findById(id);
  }
}
