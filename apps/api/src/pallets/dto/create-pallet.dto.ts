import {
  IsNotEmpty, IsEnum, IsString, IsOptional, IsNumber, IsInt, Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { PalletStatus } from '../entities/pallets.entity';

export class CreatePalletDto {
  @IsNotEmpty()
  @IsString()
  palletCode: string;

  @IsNotEmpty()
  @IsString()
  palletType: string;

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

  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  maxWeight: number;
}