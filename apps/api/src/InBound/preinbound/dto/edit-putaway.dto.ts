import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CreatePutawayItemDto } from './create-putaway.dto';

export class EditPutawayItemDto {
  @ApiPropertyOptional({ example: 5, description: 'Inbound detail row ID to update', minimum: 1 })
  @IsInt()
  @Min(1)
  id: number;

  @ApiPropertyOptional({ example: 12, description: 'Preinbound detail row reference', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  preinboundDetailId?: number;

  @ApiPropertyOptional({ example: 101, description: 'Material ID', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  matId?: number;

  @ApiPropertyOptional({ example: 'BATCH-2026-X1', description: 'Batch number' })
  @IsOptional()
  @IsString()
  batchNo?: string;

  @ApiPropertyOptional({ example: 25.5, description: 'Updated quantity', minimum: 0.001 })
  @IsOptional()
  @IsNumber()
  @Min(0.001)
  quantity?: number;

  @ApiPropertyOptional({ example: 'VOUCH-2026-001', description: 'Voucher number reference' })
  @IsOptional()
  @IsString()
  voucherNo?: string;
}

export class PutawayDetailMutationDto {
  @ApiPropertyOptional({
    type: [CreatePutawayItemDto],
    description: 'New items to add to this putaway run',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePutawayItemDto)
  create?: CreatePutawayItemDto[];

  @ApiPropertyOptional({
    type: [EditPutawayItemDto],
    description: 'Existing putaway detail lines to update',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EditPutawayItemDto)
  update?: EditPutawayItemDto[];

  @ApiPropertyOptional({
    type: [Number],
    example: [14, 15],
    description: 'Array of inbound_detail IDs to delete',
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  delete?: number[];
}

export class EditPutawayDto {
  @ApiPropertyOptional({ example: 42, description: 'Updated Pallet ID', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  palletId?: number;

  @ApiPropertyOptional({ example: 12, description: 'Updated Storage Location ID', nullable: true })
  @IsOptional()
  @Transform(({ value }) => (value === null || value === '' ? null : Number(value)))
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsInt()
  @Min(1)
  locationId?: number | null;

  @ApiPropertyOptional({ example: 'Updated destination rack', description: 'Remarks' })
  @IsOptional()
  @IsString()
  remarks?: string;

  @ApiPropertyOptional({
    type: PutawayDetailMutationDto,
    description: 'Batch changes for child item rows',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PutawayDetailMutationDto)
  breakdown?: PutawayDetailMutationDto;
}