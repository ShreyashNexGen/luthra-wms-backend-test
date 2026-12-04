import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBreakdownDto {
  @ApiProperty({ example: 10, description: 'Material ID' })
  @Type(() => Number)
  @IsNumber()
  matId: number;

  @ApiProperty({ example: 50.5, description: 'Quantity must be > 0' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  quantity: number;

}