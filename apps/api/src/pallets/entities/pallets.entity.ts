import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../common/base-entity';
import { Location } from '../../locations/entities/location.entity'; 

export enum PalletStatus {
  EMPTY      = 'EMPTY',
  LOADED     = 'LOADED',
  DAMAGED    = 'DAMAGED',
  IN_TRANSIT = 'IN_TRANSIT',
}

@Entity('pallets')
export class Pallet extends BaseEntity {

  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  palletCode: string;

  @Column({ type: 'varchar', length: 50 })
  palletType: string;

  @Column({
    type: 'enum',
    enum: PalletStatus,
    default: PalletStatus.EMPTY,
  })
  palletStatus: PalletStatus;

 @Column({ type: 'int', nullable: true, default: null })
  currentLocationId: number | null;

 
  @OneToOne(() => Location, {
  nullable: true,
  onDelete: 'SET NULL',
})
 @JoinColumn({ name: 'currentLocationId' })
 location: Location | null;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) },
  })
  currentWeight: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) },
  })
  maxWeight: number;
}