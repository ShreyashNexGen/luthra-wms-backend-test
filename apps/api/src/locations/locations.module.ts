import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocationService } from './locations.service';
import { LocationController } from './locations.controller';
import { Location } from './entities/location.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Location]),  
  ],
  controllers: [LocationController],
  providers: [LocationService],
  exports: [TypeOrmModule],               
})
export class LocationsModule {}