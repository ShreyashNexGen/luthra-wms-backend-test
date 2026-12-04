import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsNumber,
  IsOptional,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateBreakdownDto } from './create-breakdown.dto';

export class CreateBarcodeDto {
  @ApiPropertyOptional({ type: [CreateBreakdownDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBreakdownDto)
  breakdown?: CreateBreakdownDto[];

  @ApiProperty({
    example: 1,
    description: 'ID of the user generating the barcode',
  })
  @Type(() => Number)
  @IsNumber()
  createdBy: number;
}
