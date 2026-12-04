import { IsEnum, IsOptional, IsString, IsArray } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  PreinboundStatus,
  PreinboundType,
  PreinboundEntry,
  InboundStep,
} from '../entities/preinbound.entity';

export class PreinboundFilterDto {
  @ApiPropertyOptional({ example: 'VOUCH-2026', description: 'Search query across voucher or PB numbers' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: PreinboundStatus,
    isArray: true,
    example: [PreinboundStatus.OPEN, PreinboundStatus.ON_HOLD],
    description: 'Filter by one or multiple statuses',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (!value) return undefined;
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') return value.split(',').map((s) => s.trim());
    return [value];
  })
  @IsArray()
  @IsEnum(PreinboundStatus, { each: true })
  status?: PreinboundStatus[];

  @ApiPropertyOptional({ enum: PreinboundType, example: PreinboundType.PO })
  @IsOptional()
  @IsEnum(PreinboundType)
  type?: PreinboundType;

  @ApiPropertyOptional({ enum: PreinboundEntry, example: PreinboundEntry.MANUAL })
  @IsOptional()
  @IsEnum(PreinboundEntry)
  entry?: PreinboundEntry;

  @ApiPropertyOptional({ example: '2026-09-23', description: 'Order date in YYYY-MM-DD format' })
  @IsOptional()
  @IsString()
  orderDate?: string;

  @ApiPropertyOptional({ example: 'S1-01', description: 'Storage location code filter (Putaway / Summary)' })
  @IsOptional()
  @IsString()
  storageLocation?: string;

  @ApiPropertyOptional({ enum: InboundStep, example: InboundStep.PREINBOUND })
  @IsOptional()
  @Transform(({ value }) => (value !== undefined && value !== '' ? Number(value) : undefined))
  step?: InboundStep;
}