import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "client" })
export class client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  clientId: string;

  @Column()
  clientName: string;

  @Column()
  port: number;

  @Column()
  status: string;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;
}
