import { Controller, Get, Post, Patch, Body, Param, ParseIntPipe, Query, UseGuards } from '@nestjs/common';
import { LocationService } from './locations.service';
import { LocationFilterDto } from './dto/location-filter.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { paginationDto } from '../paginationDto/pagination.dto';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { AppAbility } from '../casl/casl.factory';
import { UserActionsEnum } from 'libs/api-types/src/lib/api-types';
import { PoliciesGuard } from '../casl/policies.guard';
import { ApiResponse } from '@nestjs/swagger';

@Controller('location')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post('filter')
  @ApiResponse({ status: 200, description: 'Fetch location Request Received' })
  @ApiResponse({ status: 400, description: 'Fetch location Request Failed' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "filterLocations")})
  findAll(@Body() payload: LocationFilterDto, @Query() query: paginationDto) {
    return this.locationService.findAll(payload, query);
  }

  @Get('stats')
    @ApiResponse({ status: 200, description: 'Fetch location Request Received' })
  @ApiResponse({ status: 400, description: 'Fetch location Request Failed' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "statsLocations")})
  getSummaryStats() {
    return this.locationService.getSummaryStats();
  }

  @Get(':id')
    @ApiResponse({ status: 200, description: 'Fetch location Request Received' })
  @ApiResponse({ status: 400, description: 'Fetch location Request Failed' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "getLocationById")})
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.locationService.findOne(id);
  }

  @Patch(':id')
    @ApiResponse({ status: 200, description: 'Fetch location Request Received' })
  @ApiResponse({ status: 400, description: 'Fetch location Request Failed' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Update, "updateLocation")})
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateLocationDto,
  ) {
    return this.locationService.update(id, dto);
  }
}