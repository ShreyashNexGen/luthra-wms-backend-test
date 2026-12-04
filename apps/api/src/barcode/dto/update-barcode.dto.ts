import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { BarcodeStatus } from '../enums/barcode.status.enum';
import { BarcodeStockStatus } from '../enums/barcode-stock-status.enum';
import { UpdateBreakdownPayloadDto } from './update-breakdown-payload.dto';

export class UpdateBarcodeDto {
  @ApiPropertyOptional({ example: 'S2/R1/C1/D1' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  storageLocation?: string;

  @ApiPropertyOptional({
    enum: BarcodeStatus,
    description: 'Barcode label status',
  })
  @IsOptional()
  @IsEnum(BarcodeStatus)
  barcodeStatus?: BarcodeStatus;

  @ApiPropertyOptional({
    enum: BarcodeStockStatus,
    description: 'Warehouse / stock operation status',
  })
  @IsOptional()
  @IsEnum(BarcodeStockStatus)
  stockStatus?: BarcodeStockStatus;

  @ApiPropertyOptional({
    type: UpdateBreakdownPayloadDto,
    description: 'Breakdown create/update/delete operations',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateBreakdownPayloadDto)
  breakdown?: UpdateBreakdownPayloadDto;

  @ApiProperty({
    example: 1,
    description: 'ID of the user making the update',
  })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  updatedBy: number;
}