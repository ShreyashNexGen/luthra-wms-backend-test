import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePutawayItemDto {
  @ApiProperty({ example: 12, description: 'ID of the source preinbound_detail row', minimum: 1 })
  @IsInt()
  @Min(1)
  preinboundDetailId: number;

  @ApiProperty({ example: 101, description: 'Material primary key ID', minimum: 1 })
  @IsInt()
  @Min(1)
  matId: number;

  @ApiPropertyOptional({ example: 'BATCH-2026-X1', description: 'Batch number' })
  @IsOptional()
  @IsString()
  batchNo?: string;

  @ApiProperty({ example: 50.0, description: 'Putaway quantity', minimum: 0.001 })
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @ApiProperty({ example: 'VOUCH-2026-001', description: 'Voucher number reference' })
  @IsString()
  voucherNo: string;
}

export class CreatePutawayDto {
  @ApiProperty({ example: 42, description: 'Target Pallet ID', minimum: 1 })
  @IsInt()
  @Min(1)
  palletId: number;

  @ApiPropertyOptional({ example: 'Floor bay A3 staged', description: 'Putaway execution remarks' })
  @IsOptional()
  @IsString()
  remarks?: string;

  @ApiProperty({
    type: [CreatePutawayItemDto],
    description: 'Array of items put onto this pallet run',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePutawayItemDto)
  items: CreatePutawayItemDto[];
}