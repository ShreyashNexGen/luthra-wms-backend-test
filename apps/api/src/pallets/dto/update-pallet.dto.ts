import {
  IsOptional, IsEnum, IsString, IsInt, IsNumber, Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PalletStatus } from '../entities/pallets.entity';

export class UpdatePalletDto {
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
  @IsInt()
  @Min(0)
  @Type(() => Number)
  currentLocationId?: number | null;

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