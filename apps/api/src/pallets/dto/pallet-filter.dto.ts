import {
  IsOptional, IsEnum, IsString, IsInt, IsNumber, Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PalletStatus } from '../entities/pallets.entity';

export class PalletFilterDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  id?: number;

  @IsOptional()
  @IsString()
  palletCode?: string;

  @IsOptional()
  @IsString()
  palletType?: string;

  @IsOptional()
  @IsEnum(PalletStatus)
  palletStatus?: PalletStatus;

  @IsOptional()
  @IsString()
  locationSearch?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  currentLocationId?: number;

  @IsOptional()
  @IsString()
  locationCode?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  currentWeight?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxWeight?: number;
}