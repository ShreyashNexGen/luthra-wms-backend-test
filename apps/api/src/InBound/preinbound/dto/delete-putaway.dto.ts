import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class DeletePutawayDto {
  @ApiPropertyOptional({ example: 'Accidental double scan', description: 'Reason for deletion' })
  @IsOptional()
  @IsString()
  reason?: string;
}