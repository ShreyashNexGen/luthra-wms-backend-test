import { IsString, IsOptional, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// POST /preinbound/pallet-scan
// Body for a single barcode/voucher scan event. The scanned value can be
// either a pallet code (starts a new context) or a material barcode
// (adds an item to the pallet currently in context) — the service decides
// which one it is, this DTO just makes sure the shape is valid first.
export class PalletScanDto {
  @ApiProperty({ example: 'PLT-0042', description: 'Raw scanned barcode value — a pallet code or a material barcode' })
  @IsString()
  scanValue: string;

  @ApiPropertyOptional({ example: 42, description: 'Pallet master primary key currently in context' })
  @IsOptional()
  @IsInt()
  @Min(1)
  currentPalletId?: number;
}
