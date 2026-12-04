import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ActivityGroupService } from './activity-group.service';
import { ActivityGroupDto, CreateActivityGroupDto } from './dto/create-activity-group.dto';
import { UpdateActivityGroupDto } from './dto/update-activity-group.dto';
import { ApiTags } from '@nestjs/swagger';
@ApiTags("Activity")
@Controller('v1/activitygroup')
export class ActivityGroupController {
  constructor(private readonly activityGroupService: ActivityGroupService) {}

  @Post()
  create(@Body() createActivityGroupDto: ActivityGroupDto) {
    return this.activityGroupService.create(createActivityGroupDto);
  }

  @Get()
  findAll() {
    return this.activityGroupService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.activityGroupService.findOne(+id);
  }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateActivityGroupDto: UpdateActivityGroupDto) {
  //   return this.activityGroupService.update(+id, updateActivityGroupDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.activityGroupService.remove(+id);
  // }
}
