import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuditsService } from './audits.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/roles.enum';
import { AuthGuard } from '@nestjs/passport';

@Controller('audits')
export class AuditsController {
  constructor(private readonly auditsService: AuditsService) {}

  @Get()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)
  async findAll() {
    return this.auditsService.findAll();
  }

  @Get('search')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)
  async search(@Query('term') term: string) {
    return this.auditsService.search(term);
  }

  @Get('entity/:entity')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)
  async findByEntity(@Param('entity') entity: string) {
    return this.auditsService.findByEntity(entity);
  }

  @Get('user/:userId')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)
  async findByUser(@Param('userId') userId: string) {
    return this.auditsService.findByUser(userId);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN, Role.OPERATOR, Role.VIEWER)
  async findById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.auditsService.findById(id);
  }
}
