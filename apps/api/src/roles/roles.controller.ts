import { Controller, Get, Post, Body, Patch, Param, Delete, Request, Req, ParseIntPipe, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { PatchRolePermissionDto } from './dto/patch-role-permission.dto';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PoliciesGuard } from '../casl/policies.guard';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { AppAbility } from '../casl/casl.factory';
import { UserActionsEnum } from '@starter/api-types';
import { EventLogService } from '../event-log/event-log.service';

@ApiBearerAuth()
@ApiTags('roles')
@Controller('v1/roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService,
    private readonly eventLogService: EventLogService) { }

  // ---------------------------------------Create Role and Permission Controller -------------------------------
  // This controller handles the create role and its permissions request 
  @Post()
  @ApiResponse({ status: 201, description: 'Role Created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => { return ability.can(UserActionsEnum.Create, "createRole") })
  createRole(@Body() createRoleDto: CreateRoleDto, @Request() req) {

    return this.rolesService.create(createRoleDto, req);
  }
  // Create role and its permissions Controller ends



  // ------------------------------------------Find all roles----------------------------------------
  // This controller handles the finding all of the roles request
  @Get()
  @ApiResponse({ status: 201, description: 'Role Created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => { return ability.can(UserActionsEnum.Read, "findAllRole") })
  async findAllRole(@Request() req) {
    return await this.rolesService.findAll();
  }
  // Find all roles controller ends



  // - ----------------------------------------------Find role by id controller--------------------------
  // THis controller handles the get role by id request 
  @Get(':id')
  @ApiResponse({ status: 201, description: 'Role Created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => { return ability.can(UserActionsEnum.Read, "findRoleById") })
  async findRoleById(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.rolesService.findOne(id);
  }
  // Get role by id controller end 


  // -----------------------------------------------------Update Role name--------------------------------
  // This controller handles the role name updation request
  @Patch(':id')
  @ApiResponse({ status: 201, description: 'Role Created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => { return ability.can(UserActionsEnum.Update, "updateRole") })
  updateRole(@Param('id', ParseIntPipe) id: number, @Body() createRoleDto: CreateRoleDto, @Request() req) {
    return this.rolesService.update(id, createRoleDto, req);
  }

  // -----------------------------------------------------deleteRole Role name--------------------------------
  // This controller handles the role name updation request
  @Delete(':id')
  @ApiResponse({ status: 201, description: 'Role Created' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Delete, "deleteRole")})
  deleteRole(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.rolesService.deleteRole(id,req);
   
  }


  // @Post('insert')
  // @ApiResponse({ status: 201, description: 'Permission Fetched' })
  // @ApiResponse({ status: 400, description: 'Bad Request' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // insert( @Body() createPermissionDto: CreateRoleDto, @Req() req) {
  //   return this.rolesService.insertPermission( req, createPermissionDto);
  // }

  // @Get('permissions/:id')
  // @ApiResponse({ status: 201, description: 'Permission Found' })
  // @ApiResponse({ status: 400, description: 'Bad Request' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // getPermissionsByRole(@Param('id') id: string) {
  //   return this.rolesService.getPermissions(+id);
  // }

  // @Post('role/permissions')
  // @ApiResponse({ status: 201, description: 'Role Completed' })
  // @ApiResponse({ status: 400, description: 'Bad Request' })
  // @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @ApiResponse({ status: 403, description: 'Forbidden' })
  // roleAssign(@Body() patchRolePermissionDto: PatchRolePermissionDto, @Request() req) {
  //   return this.rolesService.assignRolePermissions(patchRolePermissionDto, req);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string,@Body() createRoleDto: CreateRoleDto, @Request() req) {
  //   return this.rolesService.remove(+id,createRoleDto,req);
  // }
}
