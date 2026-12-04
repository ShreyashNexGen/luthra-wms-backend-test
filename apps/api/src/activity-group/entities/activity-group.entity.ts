import {Entity,PrimaryGeneratedColumn,Column,OneToMany, OneToOne} from "typeorm"
import { ActivityGroupPermission } from "../../activity-group-permission/entities/activity-group-permission.entity"
@Entity('activity_group')
export class ActivityGroup {
    @PrimaryGeneratedColumn()
    id:number
    @Column()
    name:string
    @OneToMany(()=>ActivityGroupPermission,(activity)=>activity.activity_group_id,{ eager: true,})
    activity:ActivityGroupPermission[]

}
