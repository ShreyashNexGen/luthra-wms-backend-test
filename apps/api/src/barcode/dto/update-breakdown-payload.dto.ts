import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsOptional,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateBreakdownDto } from './create-breakdown.dto';
import { UpdateBreakdownItemDto } from './update-breakdown-item.dto';

export class UpdateBreakdownPayloadDto {
  @ApiPropertyOptional({ type: [CreateBreakdownDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBreakdownDto)
  create?: CreateBreakdownDto[];

  @ApiPropertyOptional({ type: [UpdateBreakdownItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateBreakdownItemDto)
  update?: UpdateBreakdownItemDto[];

  @ApiPropertyOptional({
    example: [1, 2, 3],
    description: 'Breakdown row ids to delete',
  })
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsNumber({}, { each: true })
  delete?: number[];
}