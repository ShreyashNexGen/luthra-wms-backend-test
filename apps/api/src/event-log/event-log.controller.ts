import {
  Controller,
  Post,
  Body,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { EventLogService } from './event-log.service';
import { searchLogDto } from './dto/search-log.dto';
import { paginationDto } from '../paginationDto/pagination.dto';
import { PoliciesGuard } from '../casl/policies.guard';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { AppAbility } from '../casl/casl.factory';
import { UserActionsEnum } from '@starter/api-types';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('EventLog')
@Controller('v1/eventlog')
export class EventLogController {
  constructor(private readonly eventLogService: EventLogService) {}

  @Post()
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) =>
    ability.can(UserActionsEnum.Manage, 'all'),
  )
  async searchLog(
    @Query() query: paginationDto,
    @Body() searchLogDto: searchLogDto,
    @Request() req,
  ) {
    return this.eventLogService.searchLog(searchLogDto, query);
  }
}