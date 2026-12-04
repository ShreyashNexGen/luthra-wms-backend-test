import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './../../common/base-entity';
import { Pallet } from '../../pallets/entities/pallets.entity';
import { Location } from '../../locations/entities/location.entity';

export enum InventoryStatus {
  AVAILABLE = 'AVAILABLE',
  ALLOCATED = 'ALLOCATED',
  HOLD      = 'HOLD',
  DAMAGED   = 'DAMAGED',
}

@Entity('inventory')
export class Inventory extends BaseEntity {

  @PrimaryGeneratedColumn({ name: 'inventory_id' })
  id: number;

  @Column({
    type: 'enum',
    enum: InventoryStatus,
    default: InventoryStatus.AVAILABLE,
  })
  status: InventoryStatus;

  @OneToOne(() => Pallet, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pallet_id' })
  pallet: Pallet;

  @Column({ name: 'pallet_id', unique: true })
  palletId: number;

  @OneToOne(() => Location, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'location_id' })
  location: Location;

  @Column({ name: 'location_id', unique: true })
  locationId: number;
}