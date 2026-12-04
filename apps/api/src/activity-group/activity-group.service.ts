import { Injectable } from '@nestjs/common';
import { ActivityGroupDto, CreateActivityGroupDto } from './dto/create-activity-group.dto';
import { UpdateActivityGroupDto } from './dto/update-activity-group.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityGroup } from './entities/activity-group.entity';
import { ActivityGroupPermission } from '../activity-group-permission/entities/activity-group-permission.entity';
import { ActivityGroupPermissionService } from '../activity-group-permission/activity-group-permission.service';


@Injectable()
export class ActivityGroupService {
  @InjectRepository(ActivityGroup) private activityRepository: Repository<ActivityGroup>
  @InjectRepository(ActivityGroupPermission) private activityGroupPermissionRespository: Repository<ActivityGroupPermission>
  constructor(private activityGroupPermissionService: ActivityGroupPermissionService) { }
  // *--------------------------------------Create activity Group--------------------------------------*
  //#region create activity Group
  async create(createActivityGroupDto: ActivityGroupDto) {
const{fullActivity}=createActivityGroupDto
    for(let i in  fullActivity){
    const { name, activity } = fullActivity[i]
    let arr = []
    const data = this.activityRepository.create({name})
    for (let i in activity) {
      const permission = await this.activityGroupPermissionService.create(activity[i])
      arr.push(permission)
}

    data.activity=arr
    
   await this.activityRepository.save(data)
}
return "Activity created"
  }
  //#endregion

// *-----------------------------------Get All activity Group----------------*
  //#region Get All create activity Group
  async findAll() {
    return await this.activityRepository.find()
    // return `This action returns all activityGroup`;
  }
  //#endregion

  // *-----------------------------------Get activity Group by id----------------*
    //#region Get create activity Group by id
  async findOne(id: number) {
    return await this.activityRepository.findOneBy({id})
  
  }
  //#endregion

  update(id: number, updateActivityGroupDto: UpdateActivityGroupDto) {
    return `This action updates a #${id} activityGroup`;
  }

  remove(id: number) {
    return `This action removes a #${id} activityGroup`;
  }
}
