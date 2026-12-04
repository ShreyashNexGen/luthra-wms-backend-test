import { BaseEntity } from './../../common/base-entity';
import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

export enum MaterialCategory {
  SOLID = 'SOLID',
  LIQUID = 'LIQUID',
}

@Entity('materials')
export class Material extends BaseEntity {
  @PrimaryGeneratedColumn()
  matId: number;

  @Index({ unique: true })
  @Column({ nullable: true })
  matNo: string;

  @Column({ nullable: true })
  plant: string;

  @Column({ type: 'enum', enum: MaterialCategory })
  matCategory: MaterialCategory;

  @Column({ nullable: true })
  valuationType: string;

  @Column({ name: 'mat_desc', nullable: true })
  desc: string;


  @Column({ nullable: true })
  matType: string;

  @Column({ nullable: true })
  matGroup: string;

  @Column({ nullable: true })
  uom: string;

  @Column({ nullable: true })
  purchasingGroup: string;

  @Column({ nullable: true })
  abcIndicator: string;

  @Column({ nullable: true })
  mrpType: string;

  @Column({ nullable: true })
  valuationClass: string;

  @Column({ nullable: true })
  priceControl: string;

  @Column({ type: 'decimal', precision: 14, scale: 2, nullable: true })
  unitrate: number;

  @Column({ nullable: true })
  currency: string;

  @Column({ type: 'decimal', precision: 14, scale: 2, nullable: true })
  priceUnit: number;

  @Column({ type: 'decimal', precision: 14, scale: 2, nullable: true })
  qty: number;

  @Column({ default: true })
  isActive: boolean;
}