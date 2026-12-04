// apps/api/src/InBound/preinbound.controller.ts
import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, ParseIntPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

import { PreinboundService } from './preinbound.service';
import { PreinboundFilterDto } from './dto/preinbound-filter.dto';
import { CreatePreinboundDto } from './dto/create-preinbound.dto';
import { UpdateVoucherOverviewDto } from './dto/voucher-overview.dto';
import { PalletScanDto } from './dto/pallet-scan.dto';
import { CreatePutawayDto } from './dto/create-putaway.dto';
import { EditPutawayDto } from './dto/edit-putaway.dto';
import { DeletePutawayDto } from './dto/delete-putaway.dto';
import { paginationDto } from '../../paginationDto/pagination.dto';
 import { SubmitQualityCheckDto } from './dto/quality-check.dto';
@ApiTags('Preinbound')
@Controller('preinbound')
export class PreinboundController {
  constructor(private readonly svc: PreinboundService) {}



  @Get('stats/pipeline')
  @ApiOperation({ summary: 'Pipeline step counts for the stat cards' })
  getPipelineStats() {

    return this.svc.getPipelineStats();
  }

  @Get('detail/:preinboundDetailId/inbound-history')
  @ApiOperation({ summary: 'All inbound_detail rows for a given preinboundDetailId' })
  getMaterialPutawayHistory(
    @Param('preinboundDetailId', ParseIntPipe) preinboundDetailId: number,
  ) {
    return this.svc.getMaterialPutawayHistory(preinboundDetailId);
  }


  @Post('pallet-scan')
  @ApiOperation({ summary: 'Process a scanned barcode (pallet code or material barcode)' })
  processPalletScan(@Body() dto: PalletScanDto) {
   
    return this.svc.processPalletScan(dto);
  }

  @Post('pallet-submit')
  @ApiOperation({ summary: 'Atomically commit everything scanned onto a pallet into one putaway run' })
  submitPalletExecution(@Body() dto: CreatePutawayDto) {
    return this.svc.submitPalletExecution(dto);
  }

  @Patch('putaway/:inboundId')
  @ApiOperation({ summary: 'Edit a submitted putaway and its detail rows' })
  editPutaway(
    @Param('inboundId', ParseIntPipe) inboundId: number,
    @Body() dto: EditPutawayDto,
  ) {
    return this.svc.editPutaway(inboundId, dto);
  }

  @Delete('putaway/:inboundId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a putaway and reverse its stage quantities' })
  deletePutaway(
    @Param('inboundId', ParseIntPipe) inboundId: number,
    @Body() _dto: DeletePutawayDto,
  ) {
    return this.svc.deletePutaway(inboundId);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PREINBOUND CORE CRUD
  // ══════════════════════════════════════════════════════════════════════════

  @Post('filter')
  @ApiOperation({ summary: 'Paginated filtered list — step param controls Preinbound/Palletization/Putaway/Summary tab' })
  findAll(
    @Body() filter: PreinboundFilterDto,
    @Query() pagination: paginationDto,
  ) {
    return this.svc.findAll(filter, pagination);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new preinbound voucher' })
  create(@Body() dto: CreatePreinboundDto) {
    return this.svc.create(dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // VOUCHER OVERVIEW — preinbound + palletization steps (data from preinbound_details)
  // ══════════════════════════════════════════════════════════════════════════

  @Get(':preinboundId/voucher-overview')
  @ApiOperation({ summary: 'Header + preinbound_details with lock flags. Used on steps 0 and 1.' })
  getVoucherOverview(@Param('preinboundId', ParseIntPipe) preinboundId: number) {
    return this.svc.getVoucherOverview(preinboundId);
  }

  @Patch(':preinboundId/voucher-overview')
  @ApiOperation({ summary: 'Atomic bulk create / update / delete on preinbound_details. Locked rows throw 409.' })
  updateVoucherOverview(
    @Param('preinboundId', ParseIntPipe) preinboundId: number,
    @Body() dto: UpdateVoucherOverviewDto,
  ) {
    return this.svc.updateVoucherOverview(preinboundId, dto);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PUTAWAY OVERVIEW — putaway + summary steps (data from inbound_details)
  // NOTE: despite the route param being named ":preinboundId", the value
  // passed in is actually an inboundId (a pallet run id), not a preinboundId.
  // Kept as-is to avoid a breaking route change — just be aware when calling it.
  // ══════════════════════════════════════════════════════════════════════════

  @Get(':preinboundId/putaway-overview')
  @ApiOperation({ summary: 'Header + inbound_details grouped by date. Used on steps 2 and 3.' })
  getPutawayOverview(@Param('preinboundId', ParseIntPipe) preinboundId: number) {
    return this.svc.getPutawayExecutionOverview(preinboundId);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // WORKFLOW STEP ADVANCEMENT (manual, voucher-level)
  // ══════════════════════════════════════════════════════════════════════════

  @Patch(':preinboundId/palletize')
  @ApiOperation({ summary: 'Advance from Preinbound → Palletization' })
  advanceToPalletization(@Param('preinboundId', ParseIntPipe) preinboundId: number) {
    return this.svc.advanceToPalletization(preinboundId);
  }

  @Patch(':preinboundId/complete-putaway')
  @ApiOperation({ summary: 'Advance from Putaway → Summary' })
  advanceToSummary(@Param('preinboundId', ParseIntPipe) preinboundId: number) {
    return this.svc.completePutawayWorkflow(preinboundId);
  }

   @Patch(':preinboundId/quality-check')
  @ApiOperation({ summary: 'Advance from Preinbound → Quality Check' })
  advanceToQualityCheck(@Param('preinboundId', ParseIntPipe) preinboundId: number) {
    return this.svc.advanceToQualityCheck(preinboundId);
  }

  @Patch(':preinboundId/quality-check/submit')
  @ApiOperation({ summary: 'Record per-line QC pass/fail/hold results' })
  submitQualityCheck(
    @Param('preinboundId', ParseIntPipe) preinboundId: number,
    @Body() dto: SubmitQualityCheckDto,
  ) {
    return this.svc.submitQualityCheckResults(preinboundId, dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.svc.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.svc.remove(id);
  }

  @Patch('pallet/:inboundId/finalize')
  @ApiOperation({ summary: 'Atomically commit a pallet execution session and update status to completed' })
  finalizePalletRun(@Param('inboundId', ParseIntPipe) inboundId: number) {
    return this.svc.finalizePalletWorkflow(inboundId);
  }
}
