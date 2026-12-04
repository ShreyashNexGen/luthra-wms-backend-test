import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsString,
  IsOptional,
  IsArray,
  ValidateNested,
  Min,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PreinboundStatus } from '../entities/preinbound.entity';

// ── CREATE: Add a new material line to an existing voucher ─────────────────
export class CreatePreinboundDetailItemDto {
  @ApiPropertyOptional({ example: 101, description: 'Material master foreign key ID' })
  @IsOptional()
  @IsNumber()
  matId?: number;

  @ApiPropertyOptional({ example: '000010' })
  @IsOptional()
  @IsString()
  itemNo?: string;

  @ApiPropertyOptional({ example: '22000749' })
  @IsOptional()
  @IsString()
  materialCode?: string;

  @ApiPropertyOptional({ example: 'KG' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ example: 'BATCH-2026' })
  @IsOptional()
  @IsString()
  batch?: string;

  @ApiPropertyOptional({ example: 'BATCH-2026' })
  @IsOptional()
  @IsString()
  batchNo?: string;

  @ApiPropertyOptional({ example: 100, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @ApiPropertyOptional({ example: 100, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  receivedQuantity?: number;
}

// ── UPDATE: Edit an existing preinbound detail line ─────────────────────────
export class UpdatePreinboundDetailItemDto {
  @ApiProperty({ example: 1, description: 'preinboundDetailId of the row to update' })
  @IsNumber()
  id: number;

  @ApiPropertyOptional({ example: '000010' })
  @IsOptional()
  @IsString()
  itemNo?: string;

  @ApiPropertyOptional({ example: '22000749' })
  @IsOptional()
  @IsString()
  materialCode?: string;

  @ApiPropertyOptional({ example: 'KG' })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional({ example: 'BATCH-2026-REV' })
  @IsOptional()
  @IsString()
  batch?: string;

  @ApiPropertyOptional({ example: 101, description: 'Material ID' })
  @IsOptional()
  @IsNumber()
  matId?: number;

  @ApiPropertyOptional({ example: 'BATCH-2026-REV' })
  @IsOptional()
  @IsString()
  batchNo?: string;

  @ApiPropertyOptional({ example: 120, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantity?: number;

  @ApiPropertyOptional({ example: 120, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  receivedQuantity?: number;
}

// ── BULK: Atomic mutation payload ───────────────────────────────────────────
export class BulkPreinboundDetailMutationDto {
  @ApiPropertyOptional({
    type: [CreatePreinboundDetailItemDto],
    description: 'New material lines to append',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatePreinboundDetailItemDto)
  create?: CreatePreinboundDetailItemDto[];

  @ApiPropertyOptional({
    type: [UpdatePreinboundDetailItemDto],
    description: 'Existing detail lines to update (locked rows return 409)',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdatePreinboundDetailItemDto)
  update?: UpdatePreinboundDetailItemDto[];

  @ApiPropertyOptional({
    type: [Number],
    example: [1, 2],
    description: 'Array of preinboundDetailId values to delete',
  })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  delete?: number[];
}

// ── PATCH /preinbound/:id/voucher-overview ──────────────────────────────────
export class UpdateVoucherOverviewDto {
  @ApiPropertyOptional({ enum: PreinboundStatus, example: PreinboundStatus.ON_HOLD })
  @IsOptional()
  @IsEnum(PreinboundStatus)
  status?: PreinboundStatus;

  @ApiPropertyOptional({ example: '2026-09-23' })
  @IsOptional()
  @IsString()
  orderDate?: string;

  @ApiPropertyOptional({ example: 1, description: 'Current workflow step' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  currentStep?: number;

  @ApiPropertyOptional({
    type: BulkPreinboundDetailMutationDto,
    description: 'Bulk detail mutations (create/update/delete)',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BulkPreinboundDetailMutationDto)
  breakdown?: BulkPreinboundDetailMutationDto;
}