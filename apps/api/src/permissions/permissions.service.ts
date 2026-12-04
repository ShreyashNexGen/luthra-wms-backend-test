import { BadRequestException,
  ConflictException,
  Injectable,
  NotAcceptableException, 
  NotFoundException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, createQueryBuilder } from 'typeorm';
import { CreatePermissionDto } from './dto/create-permission.dto';
import { UpdatePermissionDto } from './dto/update-permission.dto';
import { Permission } from './entities/permission.entity';
import { IGenericMessageBody } from '@starter/api-types';
import { createQuery } from 'mysql2/typings/mysql/lib/Connection';
import { RolesService } from '../roles/roles.service';

@Injectable()
export class PermissionsService {

   constructor(
    @InjectRepository(Permission) private readonly permissionRepository: Repository<Permission>,
    ) {}
  

// -----------------------------------------Create Permission Service-------------------------------------
// This Service inserts permissions in permission table 
  async create(createPermissionDto: CreatePermissionDto[], req: any) {
    const permissionDataArray = []
    for (let i in createPermissionDto){
      const createPermissionInstance =  this.permissionRepository.create({...createPermissionDto[i],
        createdBy: req.user ? req.user.id : 1,
        updatedBy: req.user ? req.user.id : 1})
      const createdPermission =await this.permissionRepository.save(createPermissionInstance);
      permissionDataArray.push(createdPermission);}   
    return permissionDataArray;
  }
  // Service Ends


// -------------------------------------------------Find all Permissions---------------------------------------
// This Service finds all the permissions available in database
  async findAll(): Promise<Permission[]>{
    const permissions = await this.permissionRepository.find({relations:['roles']});
    return permissions
  }
  // Service ends


  // ---------------------------------------------Finds permission by Id------------------------------------
  // This service finds permission by Id  
  findOne(id: number) : Promise<Permission>{
    const permission = this.permissionRepository.findOne({ where: { id }, relations:['roles']});
    return permission
  }
  // Service ends 


  // --------------------------------------------Updates Permission by Id ----------------------------------------
  // This service updates the permission by Id
  async update(id: number, updatePermissionDto: UpdatePermissionDto) {
    const checkPermission = await this.findOne(id)

    console.log(checkPermission)
    if (!checkPermission){
      throw new NotFoundException("Permission does not exist")
    }
    const {affected} = await this.permissionRepository.update({id},updatePermissionDto)
    if (!affected){
        throw new BadRequestException("Could not update")
      }
    return `Permission with id ${id} of role ${checkPermission.roles[0].name} has been updated`
  }
// Service ends 




  // async update(id: number, updatePermissionDto: UpdatePermissionDto[]): Promise<Permission> {
  //   const subscription = await this.findOne(id);
  //   if (subscription) {
  //     Object.keys(updatePermissionDto).forEach((key) => {
  //       subscription[key] = updatePermissionDto[key];
  //     });
  //     return this.permissionRepository.save(subscription);
  //   } else {
  //     throw new BadRequestException(
  //       'The user with that permission does not exist in the system. Please try another permission.',
  //     );
  //   }
  // }

  async remove(id: number): Promise<IGenericMessageBody>  {
    const deleted = await this.permissionRepository.delete({ id });
    if (deleted.affected === 1) {
      return { message: `Deleted ${id} from records` };
    } else {
      throw new BadRequestException(
        `Failed to delete a user by the name of ${id}.`,
      );
    }
  }
}

