import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { CreateMaterialDto } from './create-material.dto';
import { IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class UpdateMaterialDto extends PartialType(CreateMaterialDto) {
  @ApiPropertyOptional({ example: true, description: 'Active status flag' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 2, description: 'User ID performing the update' })
  @IsOptional()
  @IsNumber()
  updatedBy?: number;
}