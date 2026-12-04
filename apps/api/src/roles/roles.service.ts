import {
  BadRequestException,
  Injectable,
  ConflictException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { IGenericMessageBody } from "@starter/api-types";
import { CreateRoleDto } from "./dto/create-role.dto";
import { UpdateRoleDto } from "./dto/update-role.dto";
import { Role } from "./entities/role.entity";
import { RolePermissions } from "./entities/role-permission.entity";
import { PermissionsService } from "../permissions/permissions.service";
import { UsersService } from "../users/users.service";
import { Permission } from "../permissions/entities/permission.entity";
import { EventLogService } from "../event-log/event-log.service";
import { EventLog } from "../event-log/entities/event-log.entity";

@Injectable()
export class RolesService {
  /**
   * Constructor
   * @param {Repository<Roles>} roleRepository
   */
  @InjectRepository(Role) private readonly roleRepository: Repository<Role>
  @InjectRepository(RolePermissions) private rolePermissionsRepository: Repository<RolePermissions>
  @InjectRepository(Permission) private permissionRepository: Repository<Permission>
  @InjectRepository(EventLog) private eventlogRepository: Repository<EventLog>
  constructor(
    private permissionService: PermissionsService,
    private usersService: UsersService,
    private eventLogService: EventLogService,


  ) { }



  // -------------------------------------------Create Role Service-----------------------------------------
  // This service creates the role and permissions that will be alloted to the role
  async create(createRoleDto: CreateRoleDto, req: any) {


    const checkRole = await this.roleRepository.findOne({ where: { name: createRoleDto.name } })
    if (checkRole) {
      throw new ConflictException("Role Name already exists")
    }
    const { name, permissions ,type} = createRoleDto;
    if (!name || name == "" || name == null) { return "plz enter vaid name" }
    const role = this.roleRepository.create({
      name,
       type,
      createdBy: req.user ? req.user.id : 1,
      updatedBy: req.user ? req.user.id : 1,
    });
    const createdPermission = await this.permissionService.create(permissions, req);
    role.permissions = createdPermission;
    const createdRole = await this.roleRepository.save(role);
    return createdRole;
  }
  // Create Role Service end


  // ----------------------------------------Find all roles service----------------------------------------
  // This service returns all the roles
  async findAll(): Promise<Role[]> {
    return await this.roleRepository.find({ relations: ['permissions'] });

  }
  // Find roles service ends


  // ---------------------------------------Find role by id service-------------------------------------
  // This service finds role by id
  async findOne(id: number): Promise<Role> {

    const role = await this.roleRepository.findOne({ where: { id }, relations: ['permissions'] });
    return role;
  }
  // Find role by id service ends


  // ---------------------------------------------Find role permissions service--------------------------
  // This service finds all the permissions of a certain role provided to its arguements
  async findRolePermission(name: string) {
    const roleData = await this.findByRole(name);
    const data = roleData[0].permissions;
    if (!data.length) {
      throw new NotFoundException("No permissions assigned to this Role");
    }
    return data;
  }
  // Find role permissions service end


  // ----------------------------------------------Find Role Service------------------------------------
  // This service finds all the details of the role provided to it
  async findByRole(name: string): Promise<Role[]> {
    console.log(name)
    const role = await this.roleRepository.find({ where: { name }, relations: ['permissions'] });
    if (!role.length) {
      throw new NotFoundException("Roles assigned to user does not exist");
    }
    return role;
  }
  // find role service end

  // -------------------------------------------------Update Role name------------------------------------
  // This service updates the role name
  async update(ids: number, createRoleDto: CreateRoleDto, req: any) {
    const role = await this.findOne(ids)
    if (!role || role.permissions.length == 0) { return ("no role found") }
    else {
      // delete the exixting permission
      for (let i in role.permissions) {
        const { id, displayName } = role.permissions[i]

   
        await this.permissionRepository.delete({ id });
      }
    }
    role.permissions = []
    // add new permission
    const { permissions ,name} = createRoleDto;
    const createdPermission = await this.permissionService.create(permissions, req);
    role.permissions = createdPermission;
    const createdRole = await this.roleRepository.save(role);


    return createdRole;

  }

// *----------------------------------------------Delete role---------------------------------*
async deleteRole(id:number,req){
  const role = await this.findOne(id)
  if (!role || role.permissions.length == 0) { return ("no role found") }
  else {
    // delete the exixting permission
    for (let i in role.permissions) {
      const { id, displayName } = role.permissions[i]

      // log.data.current.push({cid:id})
      // log.message.push({box:displayName})
      await this.permissionRepository.delete({ id });
    }
  }
  role.permissions = []
  const deletedRole= await this.roleRepository.delete({ id });
  if(deletedRole.affected==1)
  { 
  return deletedRole
  }
  else
  {
    throw new NotFoundException("role not deleted");
  }
}
  // -------------------------------------------------Insert New Permission into an existing one------------------------------------
  // This service updates the role name
  // async insertPermission(req, createRoleDto: CreateRoleDto) {
  //   const { name, permissions } = createRoleDto;
  //   console.log(name);
  //   const findExistingRolePermission = await this.findByRole(name)
  //   console.log(findExistingRolePermission)
  //   const finds = await this.rolePermissionsRepository.find({ where: { roleId: findExistingRolePermission[0].id } })
  //   const createPermission = await this.permissionService.create(permissions, req)
  //   for (let i of createPermission) {
  //     findExistingRolePermission[0].permissions.push(i)
  //   }
  //   return await this.roleRepository.save(findExistingRolePermission[0]);
  // }





}
