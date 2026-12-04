import { IsOptional, IsString, IsEnum, IsInt, IsBoolean, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { LocationStatus, LocationSide, LocationType } from '../entities/location.entity';

export class LocationFilterDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  locationId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3)
  @Type(() => Number)
  stackerNumber?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(32)
  @Type(() => Number)
  columnNumber?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  @Type(() => Number)
  rowNumber?: number;

  @IsOptional()
  @IsEnum(LocationSide)
  direction?: LocationSide;

  @IsOptional()
  @IsString()
  dipNumber?: string;

  @IsOptional()
  @IsString()
  locationCode?: string;

  @IsOptional()
  @IsEnum(LocationStatus)
  locationStatus?: LocationStatus;

  @IsOptional()
  @IsEnum(LocationType)
  type?: LocationType;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  palletPresent?: boolean;

  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  materialPresent?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  palletId?: number;
}