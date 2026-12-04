import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Preinbound } from "./preinbound.entity";

export enum QcStatus {
  PENDING = "PENDING",
  PASSED = "PASSED",
  FAILED = "FAILED",
  PARTIAL = "PARTIAL",
  HOLD = "HOLD",
}

@Entity("preinbound_details")
export class PreinboundDetail {
  @PrimaryGeneratedColumn({ name: "preinbound_detail_id" })
  preinboundDetailId: number;

  @ManyToOne(() => Preinbound, (p) => p.preinboundDetails, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "preinbound_id" })
  preinbound: Preinbound;

  @Column({ name: "preinbound_id" })
  preinboundId: number;

  @Column({ name: "item_no", nullable: true })
  itemNo: string;

  @Column({ name: "material_code", nullable: true })
  materialCode: string;

  @Column({
    name: "quantity",
    type: "decimal",
    precision: 12,
    scale: 3,
    default: 0,
  })
  quantity: number;

  @Column({ name: "unit", nullable: true })
  unit: string;

  @Column({ name: "batch", nullable: true })
  batch: string;

  @Column({ name: "mat_id", nullable: true })
  matId: number | null;

  @Column({ name: "batch_no", nullable: true })
  batchNo: string;

  @Column({
    name: "received_quantity",
    type: "decimal",
    precision: 12,
    scale: 3,
    default: 0,
  })
  receivedQuantity: number;

  @Column({
    name: "qty_to_asrs",
    type: "decimal",
    precision: 12,
    scale: 3,
    default: 0,
  })
  qtyToASRS: number;

  @Column({
    name: "qty_in_asrs",
    type: "decimal",
    precision: 12,
    scale: 3,
    default: 0,
  })
  qtyInASRS: number;

  @Column({ name: "barcode_value", nullable: true })
  barcodeValue: string;

  // ── Quality Check (per line) ──────────────────────────────────────────
  @Column({
    name: "qc_status",
    type: "enum",
    enum: QcStatus,
    default: QcStatus.PENDING,
  })
  qcStatus: QcStatus;

  @Column({
    name: "accepted_quantity",
    type: "decimal",
    precision: 12,
    scale: 3,
    default: 0,
  })
  acceptedQuantity: number;

  @Column({
    name: "rejected_quantity",
    type: "decimal",
    precision: 12,
    scale: 3,
    default: 0,
  })
  rejectedQuantity: number;

  @Column({ name: "qc_remarks", nullable: true })
  qcRemarks: string | null;

  @Column({ name: "qc_checked_by", nullable: true })
  qcCheckedBy: string | null;

  @Column({ name: "qc_checked_at", type: "timestamp", nullable: true })
  qcCheckedAt: Date | null;
}
