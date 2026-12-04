import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { BarcodeStatus } from '../enums/barcode.status.enum';
import { BarcodeStockStatus } from '../enums/barcode-stock-status.enum';

export class FilterBarcodeDto {

  @ApiPropertyOptional({
    example: 'B001',
    description: 'Optional barcode label / business code',
  })
  @IsOptional()
  @IsNumber()
  barcodeId?: number;


  @ApiPropertyOptional({
    example: 'mlfb',
    description: 'mat desc',
  })
  @IsOptional()
  @IsString()
  matDesc?: string;

  @ApiPropertyOptional({
    example: 'B001',
    description: 'Optional barcode label / business code',
  })
  @IsOptional()
  @IsString()
  barcodeName?: string;

  @ApiPropertyOptional({ example: 'S1/R2' })
  @IsOptional()
  @IsString()
  storageLocation?: string;

  @ApiPropertyOptional({
    enum: BarcodeStatus,
    description: 'Filter by barcode label status',
  })
  @IsOptional()
  @IsEnum(BarcodeStatus)
  barcodeStatus?: BarcodeStatus;

  @ApiPropertyOptional({
    enum: BarcodeStockStatus,
    description: 'Filter by warehouse / stock status',
  })
  @IsOptional()
  @IsEnum(BarcodeStockStatus)
  stockStatus?: BarcodeStockStatus;

  @ApiPropertyOptional({ example: '2026-01-01T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59.000Z' })
  @IsOptional()
  @IsDateString()
  toDate?: string;

}