import { Module } from '@nestjs/common';
import { ActivityGroupService } from './activity-group.service';
import { ActivityGroupController } from './activity-group.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityGroup } from './entities/activity-group.entity';
import { ActivityGroupPermission } from '../activity-group-permission/entities/activity-group-permission.entity';
import { ActivityGroupPermissionService } from '../activity-group-permission/activity-group-permission.service';

@Module({
  imports:[TypeOrmModule.forFeature([ActivityGroup,ActivityGroupPermission])],
  controllers: [ActivityGroupController],
  providers: [ActivityGroupService,ActivityGroupPermissionService]
})
export class ActivityGroupModule {}
