import { Controller, Get, Post, Body, Patch, Param, Delete, Request, ParseIntPipe, Req} from '@nestjs/common';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('permissions')
@Controller('v1/permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}


// -------------------------------------Create Permission Request handler -------------------------------------------
// Create Permission Request Controller, this controller will handle the incoming create permission request  
  // @Post()
  // @ApiResponse({ status: 201, description: 'Permission Created' })
  // @ApiResponse({ status: 400, description: 'Bad Request' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // create(@Body() createPermissionDto: CreatePermissionDto[], @Request() req){
  //   return this.permissionsService.create(createPermissionDto, req);
  // }
// Create Permission Request Controller end

  
// -------------------------------------------Get all permission request handler------------------------------------
// This controller handles the request to find all the permissions available in database 
  // @Get()
  // @ApiResponse({ status: 201, description: 'Permissions Fetched' })
  // @ApiResponse({ status: 400, description: 'Bad Request' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // findAll() {
  //   return this.permissionsService.findAll()
  // }
// Get All Permission Request Controller ends 


// ------------------------------------------------ Get Permission by Id Request Handler-----------------------------
// This controller handles the request to find the permission by Id 
  // @Get(':id')
  // @ApiResponse({ status: 201, description: 'Permission Fetched' })
  // @ApiResponse({ status: 400, description: 'Bad Request' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // findOne(@Param('id') id: string) {
  //   return this.permissionsService.findOne(+id);
  // }
  // Get Permission By Id Request controller ends 

  
// ------------------------------------------------Update Permission Request Handler---------------------------------
// This controller handles the request to update the permissions 
  // @Patch(':id')
  // @ApiResponse({ status: 201, description: 'Permission Fetched' })
  // @ApiResponse({ status: 400, description: 'Bad Request' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // update(@Param('id', ParseIntPipe) id: number, @Body() updatePermissionDto: UpdatePermissionDto) {
  //   return this.permissionsService.update(+id, updatePermissionDto);
  // }
// Update Permission Request Controller ends 



}
