import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BarcodeStatus } from '../enums/barcode.status.enum';
import { BarcodeStockStatus } from '../enums/barcode-stock-status.enum';

export class FilterBreakdownSearchDto {
  @ApiPropertyOptional({
    example: '12',
    description: 'Filter by barcode numeric ID',
  })
  @IsOptional()
  @IsString()
  barcodeId?: string;

  @ApiPropertyOptional({
    example: 'B001',
    description: 'Filter by barcode display name',
  })
  @IsOptional()
  @IsString()
  barcodeName?: string;

  @ApiPropertyOptional({ enum: BarcodeStatus })
  @IsOptional()
  @IsEnum(BarcodeStatus)
  barcodeStatus?: BarcodeStatus;

  @ApiPropertyOptional({ enum: BarcodeStockStatus })
  @IsOptional()
  @IsEnum(BarcodeStockStatus)
  stockStatus?: BarcodeStockStatus;

  @ApiPropertyOptional({ example: 'S1/R2' })
  @IsOptional()
  @IsString()
  storageLocation?: string;


  @ApiPropertyOptional({ example: 'Steel Rod' })
  @IsOptional()
  @IsString()
  matShortDesc?: string;


  @ApiPropertyOptional({ example: '2026-01-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.000Z' })
  @IsOptional()
  @IsDateString()
  toDate?: string;
}