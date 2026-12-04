import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Inbound } from './inbound.entity';

// One row = one material QR scan within a pallet session.
// Append-only — no updates permitted after creation.
// Same material can appear multiple times (multiple scans = multiple rows).
// Does NOT extend BaseEntity — audit fields are inherited from the parent Inbound session.
@Entity('inbound_details')
export class InboundDetail {
  @PrimaryGeneratedColumn({ name: 'inbound_detail_id' })
  inboundDetailId: number;

  @ManyToOne(() => Inbound, i => i.inboundDetails, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'inbound_id' })
  inbound: Inbound;

  @Column({ name: 'inbound_id' })
  inboundId: number;

  @Column({ name: 'voucher_no' }) // Moved from parent inbound table down to child row
  voucherNo: string;

  @Column({ name: 'preinbound_detail_id', nullable: true })
  preinboundDetailId: number | null;

  @Column({ name: 'mat_id' })
  matId: number;

  @Column({ name: 'batch_no', nullable: true })
  batchNo: string;

  @Column({ name: 'quantity', type: 'decimal', precision: 12, scale: 3 })
  quantity: number;

  @Column({ name: 'scanned_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  scannedAt: Date;
}
