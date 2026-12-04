import { Injectable } from "@nestjs/common";
import { Repository } from "typeorm";
import { RolePermissions } from "../roles/entities/role-permission.entity";
import { RolesService } from "../roles/roles.service";
import { UsersService } from "../users/users.service";
import { InjectRepository } from "@nestjs/typeorm";
import { User } from "../users/user.entity";
import { UserRoles } from "../users/user-role.entity";
import { Role } from "../roles/entities/role.entity";
import { Subscription } from "rxjs";
import { UserSubRoles } from "../users/user-subcription.role.entity";

@Injectable()
export class AuthenService{
  
  @InjectRepository(User)
  private readonly userRepository: Repository<User>
  
  @InjectRepository(UserRoles)
  private readonly userRoleRepository: Repository<UserRoles>

  @InjectRepository(Role) private readonly roleRepository: Repository<Role>

  
  // @InjectRepository(Subscription)
  // private readonly subRepository: Repository<Subscription>

  @InjectRepository(UserSubRoles)
  private readonly userSubRolesRepository: Repository<UserSubRoles>
  constructor(
    private rolesService:RolesService,
    private usersService:UsersService,
  ){
  }

  async findAllUserPermissions(roleName: string){
  const rolePermission = await this.rolesService.findRolePermission(roleName)
  return(rolePermission)
  }
  

  async findUserdetails(id:number){
    const user= await this.usersService.get(id)
    return(user)
    }
    async findUserermission(name:string){
      const permisiion= await this.rolesService.findRolePermission(name)
      return(permisiion)
      }
    
}