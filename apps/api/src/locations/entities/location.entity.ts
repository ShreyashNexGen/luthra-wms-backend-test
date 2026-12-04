import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { BaseEntity } from './../../common/base-entity';

// Status	Meaning
// EMPTY:	No pallet and no material
// EMPTY_PALLET:	Empty pallet exists in location
// OCCUPIED :pallet with material stored
// RESERVED:	Reserved for incoming stock
// BLOCKED:	Cannot use
// MAINTENANCE:	Under maintenance
export enum LocationStatus {
  EMPTY        = 'EMPTY',
  EMPTY_PALLET = 'EMPTY_PALLET',
  OCCUPIED     = 'OCCUPIED',
  RESERVED     = 'RESERVED',
  BLOCKED      = 'BLOCKED',
  MAINTENANCE  = 'MAINTENANCE',
}

export enum LocationSide {
  LEFT  = 'L0',
  RIGHT = 'R1',
}

export enum LocationType {
  OTHER = 'Other',
}

@Entity('locations')
export class Location extends BaseEntity {

  @PrimaryGeneratedColumn()
  locationId: number;

  @Column({ type: 'int' })
  stackerNumber: number;            

  @Column({ type: 'int' })
  columnNumber: number;              

  @Column({ type: 'int' })
  rowNumber: number;                

  @Column({ type: 'enum', enum: LocationSide })
  direction: LocationSide;            

  @Column()
  dipNumber: string;                  

  @Column({ unique: true })
  locationCode: string;              

  @Column({
    type: 'enum',
    enum: LocationStatus,
    default: LocationStatus.EMPTY,
  })
  locationStatus: LocationStatus;

  @Column({ default: false })
  palletPresent: boolean;

  @Column({ default: false })
  materialPresent: boolean;

  @Column({ default: 0 })
  palletId: number;

  @Column({
    type: 'enum',
    enum: LocationType,
    default: LocationType.OTHER,
  })
  type: LocationType;
}