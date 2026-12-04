import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity({ name: "navbar" })
export class Navbar {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    routeLink: string;

    @Column()
    icon: string;

    @Column()
    label: string;

    @Column({default:0})
    paraId: number;
}
