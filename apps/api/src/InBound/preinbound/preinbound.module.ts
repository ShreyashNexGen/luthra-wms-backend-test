// apps/api/src/InBound/preinbound.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Preinbound } from './entities/preinbound.entity';
import { PreinboundDetail } from './entities/preinbound-detail.entity';
import { Material } from 'apps/api/src/material/entities/material.entity';
import { Inbound } from './entities/inbound.entity';
import { InboundDetail } from './entities/inbound-detail.entity';
import { Pallet } from '../../pallets/entities/pallets.entity';
import { Location } from '../../locations/entities/location.entity';
import { PreinboundService } from './preinbound.service';
import { PreinboundController } from './preinbound.controller';
// import { PutawayItem } from './entities/putaway-item.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      Preinbound,
      PreinboundDetail,
      // PutawayItem,
      Material,
      Inbound,
      InboundDetail,
      Pallet,
      Location,
    ]),
  ],
  controllers: [PreinboundController],
  providers: [PreinboundService],
  exports: [PreinboundService],
})
export class PreinboundModule {}
