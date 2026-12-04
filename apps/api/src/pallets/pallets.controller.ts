import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, ParseIntPipe, Query,
  UseGuards,
} from '@nestjs/common';
import { PalletsService } from './pallets.service';
import { PalletFilterDto } from './dto/pallet-filter.dto';
import { CreatePalletDto } from './dto/create-pallet.dto';
import { UpdatePalletDto } from './dto/update-pallet.dto';
import { paginationDto } from '../paginationDto/pagination.dto';
import { UserActionsEnum } from 'libs/api-types/src/lib/api-types';
import { AppAbility } from '../casl/casl.factory';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { PoliciesGuard } from '../casl/policies.guard';
import { ApiResponse } from '@nestjs/swagger';

@Controller('pallets')
export class PalletsController {
  constructor(private readonly palletsService: PalletsService) {}

  @Post('filter')
    @ApiResponse({ status: 200, description: 'Fetch pallet Request Received' })
    @ApiResponse({ status: 400, description: 'Fetch pallet Request Failed' })
    @UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "filterPallets")})
  findAll(@Body() payload: PalletFilterDto, @Query() query: paginationDto) {
    return this.palletsService.findAll(payload, query);
  }

  @Get('stats')
    @ApiResponse({ status: 200, description: 'Fetch pallet Request Received' })
    @ApiResponse({ status: 400, description: 'Fetch pallet Request Failed' })
    @UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "statsPallets")})
  getSummaryStats() {
    return this.palletsService.getSummaryStats();
  }

  @Get(':id')
    @ApiResponse({ status: 200, description: 'Fetch pallet Request Received' })
    @ApiResponse({ status: 400, description: 'Fetch pallet Request Failed' })
    @UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "getPalletById")})
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.palletsService.findOne(id);
  }

  @Post()
    @ApiResponse({ status: 201, description: 'Create pallet Request Received' })
    @ApiResponse({ status: 400, description: 'Create pallet Request Failed' })
    @UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Create, "addPallet")})
  create(@Body() dto: CreatePalletDto) {
    return this.palletsService.create(dto);
  }

  @Patch(':id')
    @ApiResponse({ status: 200, description: 'Update pallet Request Received' })
    @ApiResponse({ status: 400, description: 'Update pallet Request Failed' })
    @UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Update, "updatePallet")})
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePalletDto,
  ) {
    return this.palletsService.update(id, dto);
  }

}