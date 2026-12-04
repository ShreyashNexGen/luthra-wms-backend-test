import {  Column, Entity, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";

// @Entity({name:"event_log"})
// export class EventLog  {

//     @PrimaryGeneratedColumn()
//     id:number

//     @Column()
//     userId:number

//     @Column()
//     action:string

//    @Column({ type: 'json', nullable: true })
//   payload: any;

//   @Column({ type: 'json', nullable: true })
//   query: any;

//   @Column({ type: 'json', nullable: true })
//   params: any;


//     @Column()
//     api:string

//     @Column()
//     description:string

//     @Column({ type: "timestamp", default: () => "now()"})
//     timeStamp:Date

// }


@Entity({ name: "event_log" })
export class EventLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  userId: number;

  @Column({ type: 'varchar', length: 100 })
  action: string;

  
  @Column({ type: 'longtext', nullable: true })
  payload: any;

  @Column({ type: 'longtext', nullable: true })
  query: any;

  @Column({ type: 'longtext', nullable: true })
  params: any;

  @Column({ type: 'varchar', length: 255 })
  api: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  timeStamp: Date;
}
