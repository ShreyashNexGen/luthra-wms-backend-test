import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { MaterialCategory } from '../entities/material.entity';

export class FilterMaterialDto {
  @ApiPropertyOptional({ example: '101', description: 'Material numeric or string ID' })
  @IsOptional()
  matId?: string;

  @ApiPropertyOptional({ example: 'MAT-100234' })
  @IsOptional()
  @IsString()
  matNo?: string;

  @ApiPropertyOptional({ example: 'PLANT-01' })
  @IsOptional()
  @IsString()
  plant?: string;

  @ApiPropertyOptional({ example: 'Raw Polymeric Resin', description: 'Open text material type' })
  @IsOptional()
  @IsString()
  matType?: string;

  @ApiPropertyOptional({
    enum: MaterialCategory,
    example: MaterialCategory.LIQUID,
    description: 'Category: SOLID or LIQUID',
  })
  @IsOptional()
  @IsEnum(MaterialCategory)
  matCategory?: MaterialCategory;

  @ApiPropertyOptional({ example: 'GRP-RAW-01' })
  @IsOptional()
  @IsString()
  matGroup?: string;

  @ApiPropertyOptional({ example: 'KG' })
  @IsOptional()
  @IsString()
  uom?: string;

  @ApiPropertyOptional({ example: 'Granules' })
  @IsOptional()
  @IsString()
  desc?: string;

  @ApiPropertyOptional({ example: 'PG-01' })
  @IsOptional()
  @IsString()
  purchasingGroup?: string;

  @ApiPropertyOptional({ example: '3000' })
  @IsOptional()
  @IsString()
  valuationClass?: string;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}