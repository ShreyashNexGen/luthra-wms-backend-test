import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BarcodeController } from './barcode.controller';
import { BarcodeService } from './barcode.service';

import { BarcodeEntity } from './entities/barcode.entity';
import { BarcodeBreakdownEntity } from './entities/barcode-breakdown.entity';
import { Material } from '../material/entities/material.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BarcodeEntity,
      BarcodeBreakdownEntity,
      Material,

    ]),
  ],
  controllers: [BarcodeController],
  providers: [BarcodeService],
  exports: [BarcodeService],
})
export class BarcodeModule {}