import { IsOptional, IsEnum, IsBoolean, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { LocationStatus, LocationSide, LocationType } from '../entities/location.entity';

export class UpdateLocationDto {
  @IsOptional()
  @IsEnum(LocationStatus)
  locationStatus?: LocationStatus;

  @IsOptional()
  @IsBoolean()
  palletPresent?: boolean;

  @IsOptional()
  @IsBoolean()
  materialPresent?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  palletId?: number;

  @IsOptional()
  @IsEnum(LocationType)
  type?: LocationType;
}