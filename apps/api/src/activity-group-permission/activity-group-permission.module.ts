import { Module } from '@nestjs/common';
import { ActivityGroupPermissionService } from './activity-group-permission.service';
import { ActivityGroupPermissionController } from './activity-group-permission.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityGroupPermission } from './entities/activity-group-permission.entity';

@Module({
  imports:[TypeOrmModule.forFeature([ActivityGroupPermission])],
  controllers: [ActivityGroupPermissionController],
  providers: [ActivityGroupPermissionService]
})
export class ActivityGroupPermissionModule {}
