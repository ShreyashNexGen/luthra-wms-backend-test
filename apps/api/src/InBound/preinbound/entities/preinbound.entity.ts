import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { BaseEntity } from 'apps/api/src/common/base-entity';
import { PreinboundDetail } from './preinbound-detail.entity';

export enum PreinboundStatus {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  PARTIAL_COMPLETE = 'Partial Complete',
  COMPLETE    = 'Complete',
  ON_HOLD     = 'On Hold',
  CANCELLED   = 'Cancelled',
  NG_QUALITY  = 'NG Quality'
}

export enum PreinboundType {
  PO  = 'PO',
  STO = 'STO',
}
export enum PreinboundEntry {
  MANUAL = 'Manual',
  SYSTEM_GEN = 'System_Gen',
}

export enum InboundStep {
  PREINBOUND    = 0,
  QUALITY_CHECK = 1,
  PALLETIZATION = 2,
  PUTAWAY       = 3,
  SUMMARY       = 4,
}

@Entity('preinbound')
export class Preinbound extends BaseEntity {

  @PrimaryGeneratedColumn()
  preinboundId: number;

  @Column({ name: 'manifest_quotation', nullable: true })
  manifestQuotation: string;

  @Column({ name: 'monthly_quotation', nullable: true })
  monthlyQuotation: string;

  @Column({ name: 'sales_document', nullable: true })
  salesDocument: string;

  @Column({ name: 'material_document', nullable: true })
  materialDocument: string;

  @Column({ name: 'inbound_delivery', unique: true, nullable: true })
  inboundDelivery: string;

  @Column({ nullable: true })
  supplier: string;

  @Column({ unique: true, nullable: true })
  voucherNo: string;

  @Column({ nullable: true })
  pbNo: string;

  @Column({ type: 'enum', enum: PreinboundType, nullable: true, default: PreinboundType.PO })
  type: PreinboundType;

  @Column({ type: 'enum', enum: PreinboundEntry, nullable: true, default: PreinboundEntry.SYSTEM_GEN })
  entry: PreinboundEntry;

  @Column({
    type: 'enum',
    enum: PreinboundStatus,
    default: PreinboundStatus.OPEN,
  })
  status: PreinboundStatus;

  @Column({ type: 'int', default: InboundStep.PREINBOUND })
  currentStep: InboundStep;

  @Column({ type: 'varchar', length: 30, nullable: true })
  orderDate: string;

  @OneToMany(() => PreinboundDetail, pd => pd.preinbound, { cascade: true })
  preinboundDetails: PreinboundDetail[];

  get materialDetails(): PreinboundDetail[] {
    return this.preinboundDetails;
  }

  set materialDetails(val: PreinboundDetail[]) {
    this.preinboundDetails = val;
  }
}
