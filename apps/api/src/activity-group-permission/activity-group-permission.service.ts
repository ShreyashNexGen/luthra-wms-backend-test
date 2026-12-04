import { Injectable } from '@nestjs/common';
import { CreateActivityGroupPermissionDto } from './dto/create-activity-group-permission.dto';
import { UpdateActivityGroupPermissionDto } from './dto/update-activity-group-permission.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityGroupPermission } from './entities/activity-group-permission.entity';

@Injectable()
export class ActivityGroupPermissionService {
  @InjectRepository(ActivityGroupPermission) private activityGroupPermissionRepository:Repository<ActivityGroupPermission>
  
  create(createActivityGroupPermissionDto: CreateActivityGroupPermissionDto) {
    const {controllerName, actionName,serviceName,displayName }=createActivityGroupPermissionDto
    const data=this.activityGroupPermissionRepository.create({controllerName,actionName,serviceName,displayName})
    return this.activityGroupPermissionRepository.save(data)
    // return 'This action adds a new activityGroupPermission';
  }

  findAll() {
    this.activityGroupPermissionRepository.find();
  }

  findOne(id: number) {
    return `This action returns a #${id} activityGroupPermission`;
  }

  update(id: number, updateActivityGroupPermissionDto: UpdateActivityGroupPermissionDto) {
    return `This action updates a #${id} activityGroupPermission`;
  }

  remove(id: number) {
    return `This action removes a #${id} activityGroupPermission`;
  }
}
