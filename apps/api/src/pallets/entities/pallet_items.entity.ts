import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Pallet } from './pallets.entity';
import { PreinboundDetail } from '../../InBound/preinbound/entities/preinbound-detail.entity';

@Entity('pallet_items')
export class PalletItem {

  @PrimaryGeneratedColumn({ name: 'pallet_item_id' })
  id: number;

  @ManyToOne(() => Pallet, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pallet_id' })
  pallet: Pallet;

  @Column({ name: 'pallet_id' })
  palletId: number;

  @ManyToOne(() => PreinboundDetail, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'preinbound_detail_id' })
  preinboundDetail: PreinboundDetail;

  @Column({ name: 'preinbound_detail_id' })
  preinboundDetailId: number;

  @Column({
    name: 'original_qty',
    type: 'decimal',
    precision: 12,
    scale: 3,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) },
  })
  originalQty: number;

  @Column({
    name: 'qty_out',
    type: 'decimal',
    precision: 12,
    scale: 3,
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) },
  })
  qtyOut: number;
}