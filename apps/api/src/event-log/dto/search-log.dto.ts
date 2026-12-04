import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsOptional,
  IsString,
} from 'class-validator';

export class searchLogDto {
  @ApiPropertyOptional({
    description: 'Filter by username or name',
    example: 'john',
  })
  @IsOptional()
  @IsString()
  username?: string;

  @ApiPropertyOptional({
    description: 'Filter by HTTP method(s)',
    example: ['GET', 'POST'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  action?: string[];

  @ApiPropertyOptional({
    description: 'Partial match on API path',
    example: '/api/v1/users',
  })
  @IsOptional()
  @IsString()
  api?: string;

  @ApiPropertyOptional({
    description: 'Partial match on description',
    example: 'API GET',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Partial match on payload JSON',
    example: 'page',
  })
  @IsOptional()
  @IsString()
  payload?: string;

  @ApiPropertyOptional({
    description: 'Partial match on query JSON',
    example: 'limit',
  })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional({
    description: 'Partial match on params JSON',
    example: 'id',
  })
  @IsOptional()
  @IsString()
  params?: string;

  @ApiPropertyOptional({
    description: 'Timestamp range start (ISO 8601)',
    example: '2026-01-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({
    description: 'Timestamp range end (ISO 8601)',
    example: '2026-12-31T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString()
  toDate?: string;
}