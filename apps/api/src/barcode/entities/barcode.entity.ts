import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../common/base-entity';
import { BarcodeStatus } from '../enums/barcode.status.enum';
import { BarcodeStockStatus } from '../enums/barcode-stock-status.enum';
import { BarcodeBreakdownEntity } from './barcode-breakdown.entity';

@Entity('barcodes')
export class BarcodeEntity extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    name: 'barcodeName',
    length: 20,
    nullable: true,
    default: null,
  })
  barcodeName: string | null;

  @Column({
    name: 'storageLocation',
    length: 50,
    nullable: true,
    default: null,
  })
  storageLocation: string | null;

  @Column({
    name: 'barcodeStatus',
    type: 'enum',
    enum: BarcodeStatus,
    default: BarcodeStatus.PENDING,
  })
  barcodeStatus: BarcodeStatus;

  @Column({
    name: 'stockStatus',
    type: 'enum',
    enum: BarcodeStockStatus,
    default: BarcodeStockStatus.AVAILABLE,
  })
  stockStatus: BarcodeStockStatus;

  @OneToMany(() => BarcodeBreakdownEntity, (breakdown) => breakdown.barcode, {
    cascade: true,
    eager: true,
  })
  breakdowns: BarcodeBreakdownEntity[];
}
