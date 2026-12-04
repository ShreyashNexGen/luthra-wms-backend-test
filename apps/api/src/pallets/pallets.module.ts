import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PalletsService } from './pallets.service';
import { PalletsController } from './pallets.controller';
import { Pallet } from './entities/pallets.entity';
import { PalletItem } from './entities/pallet_items.entity';
@Module({
  imports: [TypeOrmModule.forFeature([Pallet, PalletItem])],
  controllers: [PalletsController],
  providers: [PalletsService],
  exports: [PalletsService],
})
export class PalletsModule {}