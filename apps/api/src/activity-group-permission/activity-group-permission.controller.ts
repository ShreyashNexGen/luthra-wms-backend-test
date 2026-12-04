import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ActivityGroupPermissionService } from './activity-group-permission.service';
import { CreateActivityGroupPermissionDto } from './dto/create-activity-group-permission.dto';
import { UpdateActivityGroupPermissionDto } from './dto/update-activity-group-permission.dto';

@Controller('activity-group-permission')
export class ActivityGroupPermissionController {
  constructor(private readonly activityGroupPermissionService: ActivityGroupPermissionService) {}

  // @Post()
  // create(@Body() createActivityGroupPermissionDto: CreateActivityGroupPermissionDto) {
  //   return this.activityGroupPermissionService.create(createActivityGroupPermissionDto);
  // }

  // @Get()
  // findAll() {
  //   return this.activityGroupPermissionService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.activityGroupPermissionService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateActivityGroupPermissionDto: UpdateActivityGroupPermissionDto) {
  //   return this.activityGroupPermissionService.update(+id, updateActivityGroupPermissionDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.activityGroupPermissionService.remove(+id);
  // }
}
