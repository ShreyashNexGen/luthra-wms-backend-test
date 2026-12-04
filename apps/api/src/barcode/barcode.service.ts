import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';

import { BarcodeEntity } from './entities/barcode.entity';
import { BarcodeBreakdownEntity } from './entities/barcode-breakdown.entity';
import { BarcodeStatus } from './enums/barcode.status.enum';
import { BarcodeStockStatus } from './enums/barcode-stock-status.enum';
import { paginationDto } from '../paginationDto/pagination.dto';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { UpdateBarcodeDto } from './dto/update-barcode.dto';
import { FilterBarcodeDto } from './dto/filter-barcode.dto';
import { FilterBreakdownSearchDto } from './dto/filter-breakdown-search.dto';
import { Material } from '../material/entities/material.entity';

@Injectable()
export class BarcodeService {
  constructor(
    @InjectRepository(BarcodeEntity)
    private readonly barcodeRepo: Repository<BarcodeEntity>,

    @InjectRepository(BarcodeBreakdownEntity)
    private readonly breakdownRepo: Repository<BarcodeBreakdownEntity>,

    @InjectRepository(Material)
    private readonly materialRepo: Repository<Material>,
    private dataSource: DataSource,
  ) {}

  private barcodeSelect(): string[] {
    return [
      'b.id              AS id',
      'b.barcodeName     AS barcodeName',
      'b.storageLocation AS storageLocation',
      'b.barcodeStatus   AS barcodeStatus',
      'b.stockStatus     AS stockStatus',
      'b.createdBy       AS createdBy',
      'b.updatedBy       AS updatedBy',
      'b.createdOn       AS createdOn',
      'b.updatedOn       AS updatedOn',
      'u.username        AS createdByUsername',
    ];
  }

  private breakdownSelect(): string[] {
    return [
      'bd.id                                 AS id',
      'bd.matId                              AS matId',
      'bd.quantity                           AS quantity',
      'bd.quantityDispatched                 AS quantityDispatched',
      '(bd.quantity - bd.quantityDispatched) AS remainingQuantity',
      'm.shortDesc                           AS matShortDesc',
      'm.matType                             AS matType',
    ];
  }

  private normalizeDateRange(fromDate?: string, toDate?: string) {
    let from: Date | undefined;
    let to: Date | undefined;

    if (fromDate) {
      from = new Date(fromDate);
      from.setSeconds(0, 0);
    }

    if (toDate) {
      to = new Date(toDate);
      to.setSeconds(59, 999);
    }

    return { from, to };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // CREATE
  // ─────────────────────────────────────────────────────────────────────────

async create(dto: CreateBarcodeDto) {
  const barcode = this.barcodeRepo.create({
    barcodeName: null,
    storageLocation: null,
    barcodeStatus: BarcodeStatus.PENDING,
    stockStatus: BarcodeStockStatus.AVAILABLE,
    createdBy: dto.createdBy,
  });

  let savedBarcode = await this.barcodeRepo.save(barcode);

  savedBarcode.barcodeName = `B${savedBarcode.id.toString().padStart(3, '0')}`;
  savedBarcode = await this.barcodeRepo.save(savedBarcode);

  if (dto.breakdown?.length) {
    const items = dto.breakdown.map((item) =>
      this.breakdownRepo.create({
        barcode: savedBarcode,
        matId: item.matId,
        quantity: Number(item.quantity),
        quantityDispatched: 0,
      }),
    );

    await this.breakdownRepo.save(items);
  }

  return this.findOne(savedBarcode.id);
}

  // ─────────────────────────────────────────────────────────────────────────
  // FIND ALL
  // ─────────────────────────────────────────────────────────────────────────

  async findAll(payload: FilterBarcodeDto, queryDto: paginationDto) {
    const page = Number(queryDto.page) || 1;
    const limit = Number(queryDto.limit) || 10;
    const offset = (page - 1) * limit;

    const qb = this.barcodeRepo
      .createQueryBuilder('b')
      .leftJoin('users', 'u', 'u.id = b.createdBy')
      .leftJoin(BarcodeBreakdownEntity, 'bbe', 'bbe.barcode = b.id')
      .leftJoin(Material, 'm', 'm.matId = bbe.matId')
      .select(this.barcodeSelect())
      .distinct(true);

    if (payload.barcodeName?.trim()) {
      qb.andWhere('b.barcodeName LIKE :barcodeName', {
        barcodeName: `%${payload.barcodeName.trim()}%`,
      });
    }

    if (payload.barcodeId) {
      qb.andWhere('CAST(b.id AS CHAR) LIKE :barcodeId', {
        barcodeId: `%${payload.barcodeId}%`,
      });
    }

    if (payload.matDesc?.trim()) {
      qb.andWhere('LOWER(m.shortDesc) LIKE LOWER(:matDesc)', {
        matDesc: `%${payload.matDesc.trim()}%`,
      });
    }

    if (payload.storageLocation?.trim()) {
      qb.andWhere('b.storageLocation LIKE :storageLocation', {
        storageLocation: `%${payload.storageLocation.trim()}%`,
      });
    }

    if (payload.barcodeStatus) {
      qb.andWhere('b.barcodeStatus = :barcodeStatus', {
        barcodeStatus: payload.barcodeStatus,
      });
    }

    if (payload.stockStatus) {
      qb.andWhere('b.stockStatus = :stockStatus', {
        stockStatus: payload.stockStatus,
      });
    }

    const { from, to } = this.normalizeDateRange(
      payload.fromDate,
      payload.toDate,
    );

    if (from) {
      qb.andWhere('b.createdOn >= :fromDate', { fromDate: from });
    }

    if (to) {
      qb.andWhere('b.createdOn <= :toDate', { toDate: to });
    }

    const total = await qb.clone().getCount();

    const data = await qb
      .clone()
      .orderBy('b.id', 'DESC')
      .offset(offset)
      .limit(limit)
      .getRawMany();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // FIND ONE
  // ─────────────────────────────────────────────────────────────────────────

  async findOne(id: number) {
    const barcode = await this.barcodeRepo
      .createQueryBuilder('barcode')
      .leftJoinAndSelect('barcode.breakdowns', 'breakdown')
      .leftJoinAndMapOne(
        'breakdown.matData',
        Material,
        'material',
        'material.matId = breakdown.matId',
      )
      .where('barcode.id = :id', { id })
      .orderBy('breakdown.id', 'ASC')
      .getOne();

    if (!barcode) {
      throw new NotFoundException(`Barcode #${id} not found`);
    }

    return barcode;
  }

  // ─────────────────────────────────────────────────────────────────────────
  // UPDATE (PATCH STYLE)
  // ─────────────────────────────────────────────────────────────────────────

async update(id: number, dto: UpdateBarcodeDto) {
  const queryRunner = this.dataSource.createQueryRunner();

  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const barcodeRepo = queryRunner.manager.getRepository(BarcodeEntity);
    const breakdownRepo = queryRunner.manager.getRepository(BarcodeBreakdownEntity);

    // ─────────────────────────────────────────
    // 1️⃣ Load barcode with breakdowns
    // ─────────────────────────────────────────
    const barcode = await barcodeRepo.findOne({
      where: { id },
      relations: ['breakdowns'],
      lock: { mode: 'pessimistic_write' }
    });

    if (!barcode) {
      throw new NotFoundException(`Barcode #${id} not found`);
    }

    // ─────────────────────────────────────────
    // 2️⃣ Update master fields
    // ─────────────────────────────────────────
    Object.assign(barcode, {
      ...(dto.storageLocation !== undefined && {
        storageLocation: dto.storageLocation?.trim() || null,
      }),
      ...(dto.barcodeStatus !== undefined && {
        barcodeStatus: dto.barcodeStatus,
      }),
      ...(dto.stockStatus !== undefined && {
        stockStatus: dto.stockStatus,
      }),
      updatedBy: dto.updatedBy,
      updatedOn: new Date(),
    });

    await barcodeRepo.save(barcode);

    // ─────────────────────────────────────────
    // 3️⃣ CREATE (bulk insert)
    // ─────────────────────────────────────────
    if (dto.breakdown?.create?.length) {
      const createItems = dto.breakdown.create.map(item =>
        breakdownRepo.create({
          barcode,
          matId: item.matId,
          quantity: Number(item.quantity),
          quantityDispatched: 0,
        }),
      );

      await breakdownRepo.save(createItems); 
    }

    // ─────────────────────────────────────────
    // 4️⃣ ➡️UPDATE (bulk optimized)
    // ─────────────────────────────────────────
    if (dto.breakdown?.update?.length) {
      const updateIds = dto.breakdown.update.map(i => i.id);

      const existingItems = await breakdownRepo.findBy({id: In(updateIds)});

      const existingMap = new Map(existingItems.map(item => [item.id, item]));

      const updatedEntities: BarcodeBreakdownEntity[] = [];

      for (const row of dto.breakdown.update) {
        const item = existingMap.get(row.id);

        if (!item) {
          throw new NotFoundException(
            `Breakdown item #${row.id} not found`,
          );
        }

        if (row.matId !== undefined) item.matId = row.matId;
        if (row.quantity !== undefined) item.quantity = Number(row.quantity);
        if (row.quantityDispatched !== undefined) item.quantityDispatched = Number(row.quantityDispatched);

        if (item.quantityDispatched > item.quantity) {
          throw new BadRequestException( `quantityDispatched > quantity for item #${item.id}`,);
        }

        updatedEntities.push(item);
      }

      await breakdownRepo.save(updatedEntities);
    }

    // ─────────────────────────────────────────
    // 5️⃣  DELETE (direct query)
    // ─────────────────────────────────────────
    if (dto.breakdown?.delete?.length) {
      await breakdownRepo
        .createQueryBuilder()
        .delete()
        .where('id IN (:...ids)', { ids: dto.breakdown.delete })
        .andWhere('barcodeId = :barcodeId', { barcodeId: id })
        .execute();
    }

    // ─────────────────────────────────────────
    // ✅ COMMIT
    // ─────────────────────────────────────────
    await queryRunner.commitTransaction();

    return {
  success: true,
  barcodeId: id,
  updatedFields: {
    storageLocation: dto.storageLocation ?? null,
    barcodeStatus: dto.barcodeStatus ?? null,
    stockStatus: dto.stockStatus ?? null,
  },
  breakdown: {
    created: dto.breakdown?.create?.length || 0,
    updated: dto.breakdown?.update?.length || 0,
    deleted: dto.breakdown?.delete?.length || 0,
  },
  message: "Barcode updated successfully"
};

  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}

  // ─────────────────────────────────────────────────────────────────────────
  // DELETE
  // ─────────────────────────────────────────────────────────────────────────

  async remove(id: number) {
    const barcode = await this.barcodeRepo.findOne({ where: { id } });

    if (!barcode) {
      throw new NotFoundException(`Barcode #${id} not found`);
    }

    await this.barcodeRepo.remove(barcode);

    return {
      message: `Barcode #${id} deleted successfully`,
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // SEARCH MATERIALS (cross-barcode)
  // ─────────────────────────────────────────────────────────────────────────

  async FilterBreakdown(
    payload: FilterBreakdownSearchDto,
    queryDto: paginationDto,
  ) {
    const page = Number(queryDto.page) || 1;
    const limit = Number(queryDto.limit) || 10;
    const offset = (page - 1) * limit;

    const qb = this.breakdownRepo
      .createQueryBuilder('bd')
      .leftJoin('bd.barcode', 'b')
      .leftJoin('materials', 'm', 'm.matId = bd.matId')
      .leftJoin('users', 'u', 'u.id = b.createdBy')
      .select([
        ...this.breakdownSelect(),
        'b.id              AS barcodeId',
        'b.barcodeName     AS barcodeName',
        'b.storageLocation AS storageLocation',
        'b.barcodeStatus   AS barcodeStatus',
        'b.stockStatus     AS stockStatus',
        'b.createdOn       AS barcodeCreatedOn',
        'u.username        AS createdByUsername',
      ]);

    if (payload.barcodeId?.trim()) {
      qb.andWhere('CAST(b.id AS CHAR) LIKE :id', {
        id: `%${payload.barcodeId.trim()}%`,
      });
    }

    if (payload.barcodeName?.trim()) {
      qb.andWhere('b.barcodeName LIKE :barcodeName', {
        barcodeName: `%${payload.barcodeName.trim()}%`,
      });
    }

    if (payload.barcodeStatus) {
      qb.andWhere('b.barcodeStatus = :barcodeStatus', {
        barcodeStatus: payload.barcodeStatus,
      });
    }

    if (payload.stockStatus) {
      qb.andWhere('b.stockStatus = :stockStatus', {
        stockStatus: payload.stockStatus,
      });
    }

    if (payload.storageLocation?.trim()) {
      qb.andWhere('b.storageLocation LIKE :storageLocation', {
        storageLocation: `%${payload.storageLocation.trim()}%`,
      });
    }

    if (payload.matShortDesc?.trim()) {
      qb.andWhere('m.shortDesc LIKE :matShortDesc', {
        matShortDesc: `%${payload.matShortDesc.trim()}%`,
      });
    }

    const { from, to } = this.normalizeDateRange(
      payload.fromDate,
      payload.toDate,
    );

    if (from) {
      qb.andWhere('b.createdOn >= :fromDate', {
        fromDate: from,
      });
    }

    if (to) {
      qb.andWhere('b.createdOn <= :toDate', {
        toDate: to,
      });
    }

    const total = await qb.clone().getCount();

    const data = await qb
      .clone()
      .orderBy('bd.id', 'DESC')
      .offset(offset)
      .limit(limit)
      .getRawMany();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }
}