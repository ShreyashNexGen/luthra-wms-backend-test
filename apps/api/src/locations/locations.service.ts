import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './entities/location.entity';
import { LocationFilterDto } from './dto/location-filter.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { paginationDto } from '../paginationDto/pagination.dto';

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
  ) {}

  async findAll(filterDto: LocationFilterDto, query: paginationDto) {
    const {
      locationId, stackerNumber, columnNumber, rowNumber,
      direction, dipNumber, locationCode, locationStatus,
      type, palletPresent, materialPresent, palletId,
    } = filterDto;

    const page  = Number(query.page)  || 1;
    const limit = Number(query.limit) || 10;

    const qb = this.locationRepo
      .createQueryBuilder('location')
      .orderBy('location.stackerNumber', 'ASC')
      .addOrderBy('location.columnNumber', 'ASC')
      .addOrderBy('location.rowNumber', 'ASC')
      .addOrderBy('location.direction', 'ASC')
      .addOrderBy('location.dipNumber', 'ASC');

    if (locationId) {
      qb.andWhere('location.locationId = :locationId', { locationId });
    }
    if (stackerNumber) {
      qb.andWhere('location.stackerNumber = :stackerNumber', { stackerNumber });
    }
    if (columnNumber) {
      qb.andWhere('location.columnNumber = :columnNumber', { columnNumber });
    }
    if (rowNumber) {
      qb.andWhere('location.rowNumber = :rowNumber', { rowNumber });
    }
    if (direction) {
      qb.andWhere('location.direction = :direction', { direction });
    }
    if (dipNumber) {
      qb.andWhere('location.dipNumber = :dipNumber', { dipNumber });
    }
    if (locationCode) {
      qb.andWhere('location.locationCode LIKE :locationCode', {
        locationCode: `%${locationCode}%`,
      });
    }
    if (locationStatus) {
      qb.andWhere('location.locationStatus = :locationStatus', { locationStatus });
    }
    if (type) {
      qb.andWhere('location.type = :type', { type });
    }
    if (palletPresent !== undefined && palletPresent !== null) {
      qb.andWhere('location.palletPresent = :palletPresent', { palletPresent });
    }
    if (materialPresent !== undefined && materialPresent !== null) {
      qb.andWhere('location.materialPresent = :materialPresent', { materialPresent });
    }
    if (palletId !== undefined && palletId !== null) {
      qb.andWhere('CAST(location.palletId AS CHAR) LIKE :palletId', {
      palletId: `%${palletId}%`,
      });
    }

    const total = await qb.getCount();
    qb.skip((page - 1) * limit).take(limit);
    const data = await qb.getMany();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(locationId: number): Promise<Location> {
    const location = await this.locationRepo
      .createQueryBuilder('location')
      .where('location.locationId = :locationId', { locationId })
      .getOne();

    if (!location) {
      throw new NotFoundException(`Location #${locationId} not found`);
    }
    return location;
  }

  async update(locationId: number, dto: UpdateLocationDto): Promise<Location> {
    const location = await this.findOne(locationId);
    Object.assign(location, dto);
    return this.locationRepo.save(location);
  }

async getSummaryStats() {
  const result = await this.locationRepo
    .createQueryBuilder('l')
    .select('COUNT(*)', 'total')
    .addSelect(
      "SUM(CASE WHEN l.locationStatus = 'EMPTY' THEN 1 ELSE 0 END)",
      'empty',
    )
    .addSelect(
      "SUM(CASE WHEN l.locationStatus = 'OCCUPIED' THEN 1 ELSE 0 END)",
      'occupied',
    )
    .addSelect(
      "SUM(CASE WHEN l.locationStatus = 'BLOCKED' THEN 1 ELSE 0 END)",
      'blocked',
    )
    .addSelect(
      "SUM(CASE WHEN l.locationStatus = 'RESERVED' THEN 1 ELSE 0 END)",
      'reserved',
    )
    .addSelect(
      "SUM(CASE WHEN l.locationStatus = 'MAINTENANCE' THEN 1 ELSE 0 END)",
      'maintenance',
    )
    .addSelect(
      "SUM(CASE WHEN l.locationStatus = 'EMPTY_PALLET' THEN 1 ELSE 0 END)",
      'emptyPallet',
    )
    .getRawOne();

  return result;
}
}