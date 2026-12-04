import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pallet, PalletStatus } from './entities/pallets.entity';
import { PalletFilterDto } from './dto/pallet-filter.dto';
import { CreatePalletDto } from './dto/create-pallet.dto';
import { UpdatePalletDto } from './dto/update-pallet.dto';
import { paginationDto } from '../paginationDto/pagination.dto';

@Injectable()
export class PalletsService {
  constructor(
    @InjectRepository(Pallet)
    private readonly palletRepo: Repository<Pallet>,
  ) {}

  async findAll(filterDto: PalletFilterDto, query: paginationDto) {
    const {
      id, palletCode, palletType, palletStatus,
      locationSearch,                           // ← single combined field
      currentWeight, maxWeight,
    } = filterDto;

    const page  = Number(query.page)  || 1;
    const limit = Number(query.limit) || 10;

    const qb = this.palletRepo
      .createQueryBuilder('pallet')
      .leftJoin('pallet.location', 'location')
      .addSelect(['location.locationId', 'location.locationCode'])
      .orderBy('pallet.id', 'ASC');

    if (id)
      qb.andWhere('pallet.id = :id', { id });

    if (palletCode)
      qb.andWhere('pallet.palletCode LIKE :palletCode', { palletCode: `%${palletCode}%` });

    if (palletType)
      qb.andWhere('pallet.palletType LIKE :palletType', { palletType: `%${palletType}%` });

    if (palletStatus)
      qb.andWhere('pallet.palletStatus = :palletStatus', { palletStatus });

    if (locationSearch?.trim()) {
      const trimmed = locationSearch.trim();
      const asId    = parseInt(trimmed, 10);
      const isNumeric = !isNaN(asId) && String(asId) === trimmed;

      if (isNumeric) {
        qb.andWhere(
          '(pallet.currentLocationId = :locId OR location.locationCode LIKE :locCode)',
          { locId: asId, locCode: `%${trimmed}%` },
        );
      } else {
        qb.andWhere('location.locationCode LIKE :locCode', {
          locCode: `%${trimmed}%`,
        });
      }
    }

    if (currentWeight !== undefined && currentWeight !== null)
      qb.andWhere('pallet.currentWeight = :currentWeight', { currentWeight });

    if (maxWeight !== undefined && maxWeight !== null)
      qb.andWhere('pallet.maxWeight = :maxWeight', { maxWeight });

    const total = await qb.getCount();
    qb.skip((page - 1) * limit).take(limit);
    const data = await qb.getMany();

    const rows = data.map((p) => ({
      ...p,
      locationCode: p.location?.locationCode ?? null,
    }));

    return { data: rows, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: number): Promise<Pallet> {
    const pallet = await this.palletRepo
      .createQueryBuilder('pallet')
      .leftJoin('pallet.location', 'location')
      .addSelect(['location.locationId', 'location.locationCode'])
      .where('pallet.id = :id', { id })
      .getOne();

    if (!pallet) throw new NotFoundException(`Pallet #${id} not found`);
    return pallet;
  }

  async create(dto: CreatePalletDto): Promise<Pallet> {
    const pallet = this.palletRepo.create(dto);
    return this.palletRepo.save(pallet);
  }

  async update(id: number, dto: UpdatePalletDto): Promise<Pallet> {
    const pallet = await this.findOne(id);
    Object.assign(pallet, dto);
    return this.palletRepo.save(pallet);
  }

  async getSummaryStats() {
   const stats = await this.palletRepo
  .createQueryBuilder('p')
  .select('COUNT(*)', 'total')
  .addSelect(
    "SUM(CASE WHEN p.palletStatus = 'EMPTY' THEN 1 ELSE 0 END)",
    'empty'
  )
  .addSelect(
    "SUM(CASE WHEN p.palletStatus = 'LOADED' THEN 1 ELSE 0 END)",
    'loaded'
  )
  .addSelect(
    "SUM(CASE WHEN p.palletStatus = 'DAMAGED' THEN 1 ELSE 0 END)",
    'damaged'
  )
  .addSelect(
    "SUM(CASE WHEN p.palletStatus = 'IN_TRANSIT' THEN 1 ELSE 0 END)",
    'inTransit'
  )
  .getRawOne();

    return stats;
  }
}