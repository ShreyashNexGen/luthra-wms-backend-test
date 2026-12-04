import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class searchMatDto {
  @ApiPropertyOptional({
    example: 'solvent',
    description: 'Partial or full search term on material description',
  })
  @IsOptional()
  @IsString()
  matDesc?: string;
}