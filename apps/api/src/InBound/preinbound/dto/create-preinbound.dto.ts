import {
  IsOptional,
  IsString,
  IsNumber,
  Min,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMaterialDetailDto {
  @ApiProperty({ example: '000010', description: 'Item sequence number' })
  @IsString()
  itemNo: string;

  @ApiProperty({ example: '22000749', description: 'Material code / number' })
  @IsString()
  materialCode: string;

  @ApiProperty({ example: 100, description: 'Quantity', minimum: 0.001 })
  @IsNumber()
  @Min(0.001)
  quantity: number;

  @ApiProperty({ example: 'KG', description: 'Unit of measurement' })
  @IsString()
  unit: string;

  @ApiProperty({ example: 'BATCH001', description: 'Batch number' })
  @IsString()
  batch: string;
}

export { CreateMaterialDetailDto as CreatePreinboundDetailDto };

export class CreatePreinboundDto {
  @ApiProperty({ example: '0000000016', description: 'Manifest quotation number' })
  @IsString()
  manifestQuotation: string;

  @ApiProperty({ example: '1808000033', description: 'Monthly quotation number' })
  @IsString()
  monthlyQuotation: string;

  @ApiProperty({ example: '1106000006', description: 'Sales document number' })
  @IsString()
  salesDocument: string;

  @ApiProperty({ example: '4900000012', description: 'Material document number' })
  @IsString()
  materialDocument: string;

  @ApiProperty({ example: '180000265', description: 'Inbound delivery number' })
  @IsString()
  inboundDelivery: string;

  @ApiProperty({ example: '4100047069', description: 'Supplier code / ID' })
  @IsString()
  supplier: string;

  @ApiProperty({
    type: [CreateMaterialDetailDto],
    description: 'Material lines associated with this preinbound document',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMaterialDetailDto)
  materialDetails: CreateMaterialDetailDto[];

  @ApiPropertyOptional({
    type: [CreateMaterialDetailDto],
    description: 'Optional alias for materialDetails',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMaterialDetailDto)
  details?: CreateMaterialDetailDto[];
}
