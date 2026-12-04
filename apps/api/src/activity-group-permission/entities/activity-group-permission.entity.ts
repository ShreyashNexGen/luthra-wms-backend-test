import {Entity,PrimaryGeneratedColumn,Column, OneToOne, ManyToOne, JoinColumn} from 'typeorm';
import { ActivityGroup } from '../../activity-group/entities/activity-group.entity';
@Entity('activity_group_permission')
export class ActivityGroupPermission {
    @PrimaryGeneratedColumn()
    id:number
    // @Column()
    // activity_group_id:number
    @Column()
    controllerName:string
    @Column()
    actionName:string
    @Column()
    serviceName:string
    @Column()
    displayName:string
    @ManyToOne(() => ActivityGroup, (activityGroup)=>activityGroup.activity)
    @JoinColumn({name:'activity_group_id'})
    activity_group_id:ActivityGroup[]
    
}
