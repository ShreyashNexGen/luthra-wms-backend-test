import { Entity, Column } from 'typeorm';

export class BaseEntity {
    @Column({default:1})
    createdBy: number;

    @Column({default:null})
    updatedBy: number;

    @Column({ type: "timestamp", default: () => "now()"})
    createdOn: Date;

    @Column({ type: "timestamp", default: null})
    updatedOn: Date;

   
}