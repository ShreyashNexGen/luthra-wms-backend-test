import { Exclude } from 'class-transformer';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { PasswordTransformer } from './password.transformer';
import { UserRoles } from './user-role.entity';
import {BaseEntity} from '../common/base-entity';


@Entity({
  name: 'users',
})
export class User extends BaseEntity {

  @PrimaryGeneratedColumn()
  id: number;


  @Column({ unique: true })
  username: string;

  /**
   * Name column
   */
  @Column()
  name: string;


  @Column()
  email: string;

   @Column()
   mobile: string;

  
  @Column()
  profileImage?: string;

 
  @OneToMany(() => UserRoles, (role) => role.user)
  roles: UserRoles[];

  @Column({
    name: 'password',
    length: 255,
    transformer: new PasswordTransformer(),
    select: false,
  })
  @Exclude()
  password: string;


   @Column({default:true})
   isActive: boolean;

   @Column({nullable:false})
   clientId:number;

   @Exclude()
   @Column({nullable:true})
   currentHashedRefreshToken?: string;
}
