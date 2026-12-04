import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QcStatus } from '../entities/preinbound-detail.entity';

export class QualityCheckLineResultDto {
  @ApiProperty({ example: 10, description: 'Preinbound Detail ID inspected' })
  @IsInt()
  preinboundDetailId: number;

  @ApiProperty({ enum: QcStatus, example: QcStatus.PASSED, description: 'QC outcome status' })
  @IsEnum(QcStatus)
  qcStatus: QcStatus;

  @ApiPropertyOptional({ example: 100, description: 'Quantity accepted (required for PASSED / PARTIAL)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  acceptedQuantity?: number;

  @ApiPropertyOptional({ example: 0, description: 'Quantity rejected' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rejectedQuantity?: number;

  @ApiPropertyOptional({ example: 'Passed dimensional and leak inspection', description: 'Notes on QC findings' })
  @IsOptional()
  @IsString()
  qcRemarks?: string;
}

export class SubmitQualityCheckDto {
  @ApiPropertyOptional({ example: 'John Inspector', description: 'Staff name or ID who conducted QC' })
  @IsOptional()
  @IsString()
  qcCheckedBy?: string;

  @ApiProperty({
    type: [QualityCheckLineResultDto],
    description: 'Array of QC outcomes per preinbound line',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QualityCheckLineResultDto)
  results: QualityCheckLineResultDto[];
}