import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from 'apps/api/src/common/base-entity';
import { InboundDetail } from './inbound-detail.entity';
import { Pallet } from '../../../pallets/entities/pallets.entity';
import { Location } from '../../../locations/entities/location.entity';

export enum InboundStatus {
  OPEN      = 'Open',
  SUBMITTED = 'Submitted', // Visible on Putaway Tab (Step 2)
  COMPLETED = 'Completed', // Visible on Summary Tab (Step 3)
  CANCELLED = 'Cancelled',
}

// One row = one pallet scan session.
// No FK to preinbound — voucherNo is stored as plain string
// because a single pallet can hold materials from multiple vouchers.
@Entity('inbound')
export class Inbound extends BaseEntity {
  @PrimaryGeneratedColumn()
  inboundId: number;

  @Column({ name: 'pallet_id' })
  palletId: number;

  @ManyToOne(() => Pallet, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'pallet_id' })
  pallet: Pallet;

  @Column({ name: 'location_id', type: 'int', nullable: true })
  locationId: number | null;

  @ManyToOne(() => Location, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'location_id' })
  location: Location | null;

  @Column({ nullable: true })
  remarks: string;

  @Column({ type: 'enum', enum: InboundStatus, default: InboundStatus.OPEN })
  status: InboundStatus;

  // @Column({ name: 'submitted_at', type: 'timestamp', nullable: true })
  // submittedAt: Date;

  @OneToMany(() => InboundDetail, d => d.inbound, { cascade: true })
  inboundDetails: InboundDetail[];
}
