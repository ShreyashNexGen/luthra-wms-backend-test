import { Column, Entity, ManyToOne, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
//import { UserRolesEnum } from '@starter/api-types';
import {BaseEntity} from '../../common/base-entity';
import { Role } from '../../roles/entities/role.entity';
import { string } from 'joi';

 @Entity({name: 'permissions'})
  export class Permission extends BaseEntity {

    @PrimaryGeneratedColumn()
    id?: number;
  
    @Column()
    action: string;
  
    @Column()
    subject: string;

    @Column()
    displayName: string;

    @Column({default:false})
    inverted?: boolean;

    @Column({default:null})
    fields?: string;

    @Column("simple-json", {default:null})
    custom_rules?: {userId?: string};
    
    @Column({default:true})
    isActive?: boolean;

    @ManyToMany(() => Role, role => role.permissions,
    {onDelete: 'NO ACTION', onUpdate: 'NO ACTION'},
    )
    roles?: Role[];
}
  
