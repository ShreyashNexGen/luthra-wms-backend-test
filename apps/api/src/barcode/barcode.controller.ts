import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiParam } from '@nestjs/swagger';

import { BarcodeService } from './barcode.service';
import { paginationDto } from '../paginationDto/pagination.dto';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { UpdateBarcodeDto } from './dto/update-barcode.dto';
import { FilterBarcodeDto } from './dto/filter-barcode.dto';
import { FilterBreakdownSearchDto } from './dto/filter-breakdown-search.dto';

@ApiTags('Barcodes')
@Controller('barcode')
export class BarcodeController {
  constructor(private readonly barcodeService: BarcodeService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a barcode record with optional breakdown items',
  })
  create(@Body() dto: CreateBarcodeDto) {
    return this.barcodeService.create(dto);
  }

  @Post('filter')
  @ApiOperation({
    summary: 'List barcodes with filters (body) + pagination (query)',
  })
  findAll(@Body() payload: FilterBarcodeDto, @Query() query: paginationDto) {
    return this.barcodeService.findAll(payload, query);
  }

  @Post('breakdown/filter')
  @ApiOperation({
    summary: 'Search materials across all barcodes with filters',
  })
  filterBreakdown(
    @Body() filters: FilterBreakdownSearchDto,
    @Query() queryDto: paginationDto,
  ) {
    return this.barcodeService.FilterBreakdown(filters, queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get barcode details by id (view mode)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.barcodeService.findOne(id);
  }

  @Get('edit/:id')
  @ApiOperation({ summary: 'Get barcode details by id (edit mode)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  findOneForEdit(@Param('id', ParseIntPipe) id: number) {
    return this.barcodeService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary:
      'Update barcode and breakdown items (add / edit / delete) in one API',
  })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBarcodeDto) {
    return this.barcodeService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a barcode and all its breakdown entries' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.barcodeService.remove(id);
  }
}