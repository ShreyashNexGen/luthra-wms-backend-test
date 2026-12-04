import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BarcodeEntity } from './barcode.entity';

@Entity('barcode_breakdown')
export class BarcodeBreakdownEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => BarcodeEntity, (barcode) => barcode.breakdowns, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'barcodeId', referencedColumnName: 'id' })
  barcode: BarcodeEntity;

  @Column({ name: 'matId', type: 'int' })
  matId: number;

  @Column({ name: 'quantity', type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({
    name: 'quantityDispatched',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  quantityDispatched: number;
}
