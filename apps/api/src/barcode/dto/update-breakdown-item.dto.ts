import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateBreakdownItemDto {
  @ApiProperty({ example: 12, description: 'Breakdown row id' })
  @Type(() => Number)
  @IsNumber()
  id: number;

  @ApiPropertyOptional({
    example: 1001,
    description: 'Material ID',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  matId?: number;

  @ApiPropertyOptional({
    example: 25,
    description: 'Updated total quantity',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  quantity?: number;

  @ApiPropertyOptional({
    example: 5,
    description: 'Updated dispatched quantity',
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  quantityDispatched?: number;
}