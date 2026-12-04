import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './../../common/base-entity';
import { Pallet } from '../../pallets/entities/pallets.entity';
import { Location } from '../../locations/entities/location.entity';

export enum TransactionType {
  INBOUND     = 'INBOUND',
  OUTBOUND    = 'OUTBOUND',
  RELOCATION  = 'RELOCATION',
  RETURN      = 'RETURN',
  DAMAGE      = 'DAMAGE',
  ADJUSTMENT  = 'ADJUSTMENT',
}

@Entity('inventory_transactions')
export class InventoryTransaction extends BaseEntity {

  @PrimaryGeneratedColumn({ name: 'transaction_id' })
  id: number;

  @Column({
    name: 'transaction_type',
    type: 'enum',
    enum: TransactionType,
  })
  transactionType: TransactionType;

  @Column({ name: 'reference_type', type: 'varchar', length: 100, nullable: true })
  referenceType: string | null;

  @Column({ name: 'reference_id', type: 'int', nullable: true })
  referenceId: number | null;

  @Column({
    name: 'qty',
    type: 'decimal',
    precision: 12,
    scale: 3,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) },
  })
  qty: number;

  // History tracks many actions for a single pallet
  @ManyToOne(() => Pallet, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'pallet_id' })
  pallet: Pallet | null;

  @Column({ name: 'pallet_id', nullable: true })
  palletId: number | null;

  // History tracks many actions for a single location
  @ManyToOne(() => Location, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'location_id' })
  location: Location;

  @Column({ name: 'location_id' })
  locationId: number;
}