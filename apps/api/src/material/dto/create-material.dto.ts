import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { MaterialCategory } from '../entities/material.entity';

export class CreateMaterialDto {
  @ApiPropertyOptional({ example: 'MAT-100234', description: 'Unique material code / number' })
  @IsOptional()
  @IsString()
  matNo?: string;

  @ApiProperty({ example: 'PLANT-01', description: 'Plant identifier' })
  @IsString()
  plant: string;

  @ApiProperty({   
    enum: MaterialCategory,
    example: MaterialCategory.SOLID,
    description: 'Category of material: SOLID or LIQUID',
  })
  @IsEnum(MaterialCategory)
  matCategory: MaterialCategory;   

  @ApiPropertyOptional({ example: 'Standard Valuation' })
  @IsOptional()
  @IsString()
  valuationType?: string;

  @ApiProperty({ example: 'High Density Polyethylene Granules', description: 'Material description' })
  @IsString()
  desc: string;

  @ApiProperty({ example: 'Raw Polymeric Resin', description: 'Open text classification for material type' })
  @IsString()
  matType: string;

  @ApiPropertyOptional({ example: 'GRP-RAW-01', description: 'Material group code' })
  @IsOptional()
  @IsString()
  matGroup?: string;

  @ApiProperty({ example: 'KG', description: 'Unit of measure (e.g. KG, L, PCS)' })
  @IsString()
  uom: string;

  @ApiPropertyOptional({ example: 'PG-01' })
  @IsOptional()
  @IsString()
  purchasingGroup?: string;

  @ApiPropertyOptional({ example: 'A' })
  @IsOptional()
  @IsString()
  abcIndicator?: string;

  @ApiPropertyOptional({ example: 'PD' })
  @IsOptional()
  @IsString()
  mrpType?: string;

  @ApiPropertyOptional({ example: '3000' })
  @IsOptional()
  @IsString()
  valuationClass?: string;

  @ApiPropertyOptional({ example: 'S' })
  @IsOptional()
  @IsString()
  priceControl?: string;

  @ApiPropertyOptional({ example: 45.5, description: 'Rate per unit' })
  @IsOptional()
  @IsNumber()
  unitrate?: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ example: 1, description: 'Price unit base' })
  @IsOptional()
  @IsNumber()
  priceUnit?: number;

  @ApiPropertyOptional({ example: 500, description: 'Initial or on-hand quantity' })
  @IsOptional()
  @IsNumber()
  qty?: number;

  @ApiPropertyOptional({ example: 1, description: 'User ID of creator' })
  @IsOptional()
  @IsNumber()
  createdBy?: number;
}