// apps/api/src/InBound/preinbound.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, In, Repository } from "typeorm";

import {
  Preinbound,
  InboundStep,
  PreinboundStatus,
  PreinboundType,
  PreinboundEntry,
} from "./entities/preinbound.entity";
import { PreinboundDetail, QcStatus } from "./entities/preinbound-detail.entity";
import { Inbound, InboundStatus } from "./entities/inbound.entity";
import { InboundDetail } from "./entities/inbound-detail.entity";
import { Pallet,PalletStatus } from "../../pallets/entities/pallets.entity";
import { Material } from "apps/api/src/material/entities/material.entity";
import { Location } from "../../locations/entities/location.entity";

import { PreinboundFilterDto } from "./dto/preinbound-filter.dto";
import { CreatePreinboundDto } from "./dto/create-preinbound.dto";
import { UpdateVoucherOverviewDto } from "./dto/voucher-overview.dto";
import { PalletScanDto } from "./dto/pallet-scan.dto";
import { CreatePutawayDto } from "./dto/create-putaway.dto";
import { EditPutawayDto } from "./dto/edit-putaway.dto";
import { paginationDto } from "../../paginationDto/pagination.dto";
import { SubmitQualityCheckDto } from "./dto/quality-check.dto";


const PALLETIZABLE_QC_STATUSES = [QcStatus.PASSED, QcStatus.PARTIAL];

@Injectable()
export class PreinboundService {
  constructor(
    @InjectRepository(Preinbound) private readonly repo: Repository<Preinbound>,
    @InjectRepository(PreinboundDetail)
    private readonly detailRepo: Repository<PreinboundDetail>,
    @InjectRepository(Inbound)
    private readonly inboundRepo: Repository<Inbound>,
    @InjectRepository(InboundDetail)
    private readonly inboundDetailRepo: Repository<InboundDetail>,
    @InjectRepository(Pallet)
    private readonly palletRepo: Repository<Pallet>,
    @InjectRepository(Location)
    private readonly locationRepo: Repository<Location>,
    private readonly dataSource: DataSource,
  ) {}

  private async assertPalletUsable(palletId: number): Promise<Pallet> {
    const pallet = await this.palletRepo.findOne({ where: { id: palletId } });
    if (!pallet) {
      throw new NotFoundException(
        `Pallet ID "${palletId}" is not registered in the system.`,
      );
    }
     if (pallet.palletStatus === PalletStatus.LOADED) {
      throw new BadRequestException(
        `Pallet "${pallet.palletCode}" is flagged LOADED and cannot be used for putaway.`,
      );
    }
    if (pallet.palletStatus === PalletStatus.DAMAGED) {
      throw new BadRequestException(
        `Pallet "${pallet.palletCode}" is flagged DAMAGED and cannot be used for putaway.`,
      );
    }
    return pallet;
  }

  private async findUsablePalletByCode(palletCode: string): Promise<Pallet> {
    const pallet = await this.palletRepo.findOne({ where: { palletCode } });
    if (!pallet) {
      throw new NotFoundException(`Pallet code "${palletCode}" is not registered in the system.`);
    }
    return this.assertPalletUsable(pallet.id);
  }

  // ==========================================
  // SHARED SELECT FRAGMENTS
  // ==========================================

  private readonly voucherSelect = [
    "v.preinboundId       AS preinboundId",
    "v.manifestQuotation  AS manifestQuotation",
    "v.monthlyQuotation   AS monthlyQuotation",
    "v.salesDocument      AS salesDocument",
    "v.materialDocument   AS materialDocument",
    "v.inboundDelivery    AS inboundDelivery",
    "v.supplier           AS supplier",
    "v.voucherNo          AS voucherNo",
    "v.pbNo               AS pbNo",
    "v.type               AS type",
    "v.status             AS status",
    "v.currentStep        AS currentStep",
    "v.orderDate          AS orderDate",
    "v.createdBy          AS createdBy",
  ];

  private readonly detailSelect = [
    "pd.preinboundDetailId AS preinboundDetailId",
    "pd.itemNo             AS itemNo",
    "pd.materialCode       AS materialCode",
    "pd.quantity           AS quantity",
    "pd.unit               AS unit",
    "pd.batch              AS batch",
    "pd.matId              AS matId",
    "pd.batchNo            AS batchNo",
    "pd.receivedQuantity   AS receivedQuantity",
    "pd.qtyToASRS          AS qtyToASRS",
    "pd.qtyInASRS          AS qtyInASRS",
    "pd.barcodeValue       AS barcodeValue",
    "m.shortDesc           AS matShortDesc",
    "m.matType             AS matType",
    "m.uom                 AS uom",
    "m.manufacture         AS manufacture",
    "m.isActive            AS isActive",
  ];

  private buildBarcode(
    voucherNo: string,
    matIdOrCode: number | string,
    batchNo?: string,
  ): string {
    return `VCH-${voucherNo}-${matIdOrCode}${batchNo ? "-" + batchNo : ""}`;
  }


  private assertQcClearedForAllocation(line: PreinboundDetail): void {
    if (!PALLETIZABLE_QC_STATUSES.includes(line.qcStatus)) {
      throw new BadRequestException(
        `PreinboundDetail #${line.preinboundDetailId} has not cleared Quality Check (status: ${line.qcStatus}) and cannot be allocated to ASRS.`,
      );
    }
  }

  // ==========================================
  // FIND ALL (with step-aware filtering)
  // ==========================================

  async findAll(filterDto: PreinboundFilterDto, pagination: paginationDto) {
    const { search, status, type, entry, orderDate, step, storageLocation } = filterDto;
    const page = Number(pagination.page) || 1;
    const limit = Number(pagination.limit) || 25;

    // Handle Pallet Driven Stages (Putaway=3, Summary=4)
    if (step != null && (Number(step) === 3 || Number(step) === 4)) {
      const stepNum = Number(step);
      const inboundQb = this.inboundRepo
        .createQueryBuilder("ib")
        .leftJoin("ib.inboundDetails", "idd")
        .leftJoin(Pallet, "pal", "pal.id = ib.palletId")
        .leftJoin(Location, "loc", "loc.locationId = ib.locationId")
        .select([
          "ib.inboundId AS inboundId",
          "ib.palletId AS palletId",
          "MAX(pal.palletCode) AS palletCode",
          "ib.locationId AS locationId",
          "ib.status AS status",
          "ib.remarks AS remarks",
          "ib.createdBy AS createdBy",
          "ib.createdOn AS createdOn",
          "COUNT(DISTINCT idd.voucher_no) AS uniqueVouchersCount",
        ])
        .groupBy("ib.inboundId")
        .orderBy("ib.createdOn", "DESC");

      if (search) {
        inboundQb.andWhere(
          "(CAST(ib.palletId AS CHAR) LIKE :s OR pal.palletCode LIKE :s OR ib.remarks LIKE :s OR idd.voucherNo LIKE :s OR loc.locationCode LIKE :s)",
          { s: `%${search}%` },
        );
      }

      if (orderDate) {
        inboundQb.andWhere("DATE(ib.createdOn) = :orderDate", { orderDate });
      }

      if (storageLocation?.trim()) {
        inboundQb.andWhere("loc.locationCode LIKE :storageLoc", {
          storageLoc: `%${storageLocation.trim()}%`,
        });
      }

      if (stepNum === 3) {
        inboundQb.andWhere("ib.status = :stepStatus", {
          stepStatus: InboundStatus.SUBMITTED,
        });
      } else if (stepNum === 4) {
        inboundQb.andWhere("ib.status = :stepStatus", {
          stepStatus: InboundStatus.COMPLETED,
        });
      }

      const total = await inboundQb.getCount();
      inboundQb.skip((page - 1) * limit).take(limit);

      const rawData = await inboundQb.getRawMany();
      const locationIds = [
        ...new Set(rawData.map((row) => Number(row.locationId)).filter(Boolean)),
      ];
      const locations = locationIds.length
        ? await this.locationRepo.findBy({ locationId: In(locationIds) })
        : [];
      const locationMap = new Map(
        locations.map((location) => [location.locationId, location.locationCode]),
      );

      const formattedData = rawData.map((r) => ({
        inboundId: Number(r.inboundId),
        palletId: r.palletId,
        palletCode: r.palletCode || null,
        locationId: r.locationId ? Number(r.locationId) : null,
        storageLocation: r.locationId
          ? locationMap.get(Number(r.locationId)) ?? null
          : null,
        status: r.status,
        remarks: r.remarks,
        createdBy: r.createdBy,
        createdOn: r.createdOn,
        aggregatedTypes: "MIXED",
        uniqueVouchersCount: Number(r.uniqueVouchersCount || 0),
      }));

      return {
        data: formattedData,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    }

    // Standard filter conditions for Planning Steps (0 & 1,2)
    let qb = this.repo.createQueryBuilder("p").orderBy("p.createdOn", "DESC");

    if (search)
      qb.andWhere(
        "(p.inboundDelivery LIKE :s OR p.manifestQuotation LIKE :s OR p.monthlyQuotation LIKE :s OR p.salesDocument LIKE :s OR p.materialDocument LIKE :s OR p.supplier LIKE :s OR p.voucherNo LIKE :s OR p.pbNo LIKE :s)",
        {
          s: `%${search}%`,
        },
      );
    if (status && (Array.isArray(status) ? status.length > 0 : status)) {
  const statusArray = Array.isArray(status) ? status : [status];
  qb.andWhere("p.status IN (:...statusArray)", { statusArray });
}
    if (type) qb.andWhere("p.type = :type", { type });
    if (entry) qb.andWhere("p.entry = :entry", { entry });
    if (orderDate)
      qb.andWhere("p.orderDate LIKE :od", { od: `%${orderDate}%` });
    

    if (step != null) {
      const stepNum = Number(step);

      if (stepNum === 0) {
        qb.andWhere("p.currentStep = :s", { s: InboundStep.PREINBOUND });
      } else if (stepNum === 1) {
        qb.andWhere("p.currentStep = :s", { s: InboundStep.QUALITY_CHECK });
      } else if (stepNum === 2) {
        qb.andWhere("p.currentStep = :s", { s: InboundStep.PALLETIZATION });
        qb.andWhere((pSub) => {
          const subQuery = pSub
            .subQuery()
            .select("pd.preinbound_id")
            .from("preinbound_details", "pd")
            .where("pd.qc_status IN (:...palletizableStatuses)", {
              palletizableStatuses: PALLETIZABLE_QC_STATUSES,
            })
            .andWhere("(pd.accepted_quantity - pd.qty_to_asrs - pd.qty_in_asrs) > 0")
            .getQuery();
          return "p.preinboundId IN " + subQuery;
        });
      }
    }

    const total = await qb.getCount();
    qb.skip((page - 1) * limit).take(limit);
    const data = await qb.getMany();
    const preinboundIds = data.map((row) => row.preinboundId);
    const quantityRows = preinboundIds.length
      ? await this.detailRepo
          .createQueryBuilder("pd")
          .select("pd.preinboundId", "preinboundId")
          .addSelect("SUM(pd.receivedQuantity)", "receivedQuantity")
          .addSelect("SUM(pd.acceptedQuantity)", "acceptedQuantity")
          .addSelect("SUM(pd.qtyToASRS)", "qtyToASRS")
          .addSelect("SUM(pd.qtyInASRS)", "qtyInASRS")
          .where("pd.preinboundId IN (:...ids)", { ids: preinboundIds })
          .groupBy("pd.preinboundId")
          .getRawMany()
      : [];
    const quantityMap = new Map(
      quantityRows.map((row) => [
        Number(row.preinboundId),
        {
          receivedQuantity: Number(row.receivedQuantity || 0),
          acceptedQuantity: Number(row.acceptedQuantity || 0),
          qtyToASRS: Number(row.qtyToASRS || 0),
          qtyInASRS: Number(row.qtyInASRS || 0),
        },
      ]),
    );

    const enrichedData = await Promise.all(
      data.map(async (row) => {
        const inboundRunsCount = await this.inboundRepo
          .createQueryBuilder("ib")
          .innerJoin("ib.inboundDetails", "idd")
          .where("idd.voucherNo = :voucherNo", { voucherNo: row.voucherNo })
          .andWhere("ib.status = :status", { status: InboundStatus.SUBMITTED })
          .getCount();
        const quantities = quantityMap.get(row.preinboundId) ?? {
          receivedQuantity: 0,
          acceptedQuantity: 0,
          qtyToASRS: 0,
          qtyInASRS: 0,
        };
        return {
          ...row,
          receivedQuantity: quantities.receivedQuantity,
          quantity: quantities.receivedQuantity,
          qtyToASRS: quantities.qtyToASRS,
          qtyInASRS: quantities.qtyInASRS,
          // Remaining-to-palletize is now driven by accepted quantity, not
          // raw received quantity — rejected quantity is never palletizable.
          remainingQuantity: Math.max(
            0,
            quantities.acceptedQuantity -
              quantities.qtyToASRS -
              quantities.qtyInASRS,
          ),
          inboundRunsCount,
        };
      }),
    );

    return {
      data: enrichedData,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // ==========================================
  // FIND ONE / CREATE / DELETE
  // ==========================================

  async findOne(id: number): Promise<Preinbound> {
    const rec = await this.repo.findOne({ where: { preinboundId: id } });
    if (!rec) throw new NotFoundException(`Preinbound #${id} not found`);
    return rec;
  }

  async create(dto: CreatePreinboundDto): Promise<Preinbound> {
    const items = dto.materialDetails || dto.details || [];

    if (dto.inboundDelivery) {
      const existing = await this.repo.findOne({
        where: [
          { inboundDelivery: dto.inboundDelivery },
          { voucherNo: dto.inboundDelivery },
        ],
      });
      if (existing) {
        throw new ConflictException(
          `Preinbound record with Inbound Delivery "${dto.inboundDelivery}" already exists.`,
        );
      }
    }

    const materialRepo = this.dataSource.getRepository(Material);
    const materialCodes = items
      .map((item) => item.materialCode)
      .filter((code): code is string => Boolean(code));

    const materials = materialCodes.length
      ? await materialRepo.find({
          where: { matNo: In(materialCodes) },
        })
      : [];

    const matMap = new Map(materials.map((m) => [m.matNo, m]));

    const voucherNumber = dto.inboundDelivery;
    const pbNumber =
      dto.materialDocument || dto.salesDocument || dto.inboundDelivery;

    const entity = this.repo.create({
      manifestQuotation: dto.manifestQuotation,
      monthlyQuotation: dto.monthlyQuotation,
      salesDocument: dto.salesDocument,
      materialDocument: dto.materialDocument,
      inboundDelivery: dto.inboundDelivery,
      supplier: dto.supplier,
      voucherNo: voucherNumber,
      pbNo: pbNumber,
      type: PreinboundType.PO,
      entry: PreinboundEntry.SYSTEM_GEN,
      status: PreinboundStatus.OPEN,
      currentStep: InboundStep.PREINBOUND,
      orderDate: new Date().toISOString().split("T")[0],
    });

    if (items.length) {
      entity.preinboundDetails = items.map((d) => {
        const matchedMat = d.materialCode
          ? matMap.get(d.materialCode)
          : undefined;
        const matId = matchedMat ? matchedMat.matId : null;
        const qty = Number(d.quantity);
        const batchStr = d.batch || "";

        return this.detailRepo.create({
          itemNo: d.itemNo,
          materialCode: d.materialCode,
          quantity: qty,
          unit: d.unit,
          batch: batchStr,
          matId: matId as any,
          batchNo: batchStr,
          receivedQuantity: qty,
          qtyToASRS: 0,
          qtyInASRS: 0,
          acceptedQuantity: 0,
          rejectedQuantity: 0,
          qcStatus: QcStatus.PENDING,
          barcodeValue: this.buildBarcode(
            voucherNumber,
            d.materialCode,
            batchStr,
          ),
        });
      });
    }

    return this.repo.save(entity);
  }

  async remove(id: number): Promise<void> {
    const rec = await this.findOne(id);
    await this.repo.remove(rec);
  }

  // ==========================================
  // PIPELINE STATS
  // ==========================================

async getPipelineStats() {
    const preinboundRaw = await this.repo
      .createQueryBuilder("p")
      .select("COUNT(p.preinboundId)", "count")
      .where("p.currentStep = :s", { s: InboundStep.PREINBOUND })
      .getRawOne();

    const qualityCheckRaw = await this.repo
      .createQueryBuilder("p")
      .select("COUNT(p.preinboundId)", "count")
      .where("p.currentStep = :s", { s: InboundStep.QUALITY_CHECK })
      .getRawOne();

    const palletizationVouchers = await this.repo
      .createQueryBuilder("p")
      .select("COUNT(DISTINCT p.preinboundId)", "count")
      .where("p.currentStep = :s", { s: InboundStep.PALLETIZATION })
      .andWhere((pSub) => {
        const subQuery = pSub
          .subQuery()
          .select("pd.preinbound_id")
          .from("preinbound_details", "pd")
          .where("pd.qc_status IN (:...palletizableStatuses)", {
            palletizableStatuses: PALLETIZABLE_QC_STATUSES,
          })
          .andWhere("(pd.accepted_quantity - pd.qty_to_asrs - pd.qty_in_asrs) > 0")
          .getQuery();
        return "p.preinboundId IN " + subQuery;
      })
      .getRawOne();

    const palletCounts = await this.inboundRepo
      .createQueryBuilder("ib")
      .select([
        "SUM(CASE WHEN ib.status = :submittedStatus THEN 1 ELSE 0 END) AS putaway",
        "SUM(CASE WHEN ib.status = :completedStatus THEN 1 ELSE 0 END) AS summary",
      ])
      .setParameter("submittedStatus", InboundStatus.SUBMITTED)
      .setParameter("completedStatus", InboundStatus.COMPLETED)
      .getRawOne();

    return {
      preinbound: Number(preinboundRaw?.count ?? 0),
      qualityCheck: Number(qualityCheckRaw?.count ?? 0),
      palletization: Number(palletizationVouchers?.count ?? 0),
      putaway: Number(palletCounts?.putaway ?? 0),
      summary: Number(palletCounts?.summary ?? 0),
    };
  }
  
  // ==========================================
  // VOUCHER OVERVIEW (Preinbound / Palletization)
  // ==========================================

  async getVoucherOverview(preinboundId: number): Promise<any> {
    const voucherRaw = await this.repo
      .createQueryBuilder("v")
      .select(this.voucherSelect)
      .where("v.preinboundId = :preinboundId", { preinboundId })
      .getRawOne();

  if (!voucherRaw) {
      throw new NotFoundException(`Preinbound #${preinboundId} not found`);
  }

        const detailsRaw = await this.detailRepo
      .createQueryBuilder("pd")
      .leftJoin(Material, "m", "m.matId = pd.matId OR m.matNo = pd.materialCode")
      .select([
        "pd.preinboundDetailId AS preinboundDetailId",
        "pd.itemNo             AS itemNo",
        "pd.materialCode       AS materialCode",
        "pd.quantity           AS quantity",
        "pd.unit               AS unit",
        "pd.batch              AS batch",
        "pd.matId              AS matId",
        "pd.batchNo            AS batchNo",
        "pd.receivedQuantity   AS receivedQuantity",
        "pd.acceptedQuantity   AS acceptedQuantity",
        "pd.rejectedQuantity   AS rejectedQuantity",
        "pd.qtyToASRS          AS qtyToASRS",
        "pd.qtyInASRS          AS qtyInASRS",
        "pd.barcodeValue       AS barcodeValue",
        "pd.qcStatus           AS qcStatus",
        "pd.qcRemarks          AS qcRemarks",
        "pd.qcCheckedBy        AS qcCheckedBy",
        "pd.qcCheckedAt        AS qcCheckedAt",
        "m.matNo               AS matNo",
        "m.matCategory         AS matCategory",
        "m.desc                AS matDesc",
        "m.matType             AS matType",
        "m.uom                 AS uom",
        "m.isActive            AS isActive",
      ])
      .where("pd.preinboundId = :preinboundId", { preinboundId })
      .orderBy("pd.preinboundDetailId", "ASC")
      .getRawMany();

    const mappedDetails = detailsRaw.map((row) => ({
      preinboundDetailId: row.preinboundDetailId,
      itemNo: row.itemNo || "",
      materialCode: row.materialCode || row.matNo || "",
      quantity: Number(row.quantity ?? row.receivedQuantity ?? 0),
      unit: row.unit || row.uom || "KG",
      batch: row.batch || row.batchNo || "—",
      matId: row.matId,
      batchNo: row.batch || row.batchNo || "—",
      receivedQuantity: Number(row.receivedQuantity ?? row.quantity ?? 0),
      acceptedQuantity: Number(row.acceptedQuantity || 0),
      rejectedQuantity: Number(row.rejectedQuantity || 0),
      qtyToASRS: Number(row.qtyToASRS || 0),
      qtyInASRS: Number(row.qtyInASRS || 0),
      barcodeValue: row.barcodeValue || "",
      qcStatus: row.qcStatus,
      qcRemarks: row.qcRemarks || "",
      qcCheckedBy: row.qcCheckedBy || "",
      qcCheckedAt: row.qcCheckedAt,
      matData: {
        matId: row.matId,
        matNo: row.materialCode || row.matNo || "",
        matCategory: row.matCategory || "",
        desc: row.matDesc || "—",
        matType: row.matType || "-",
        uom: row.unit || row.uom || "—",
        isActive: Boolean(row.isActive),
      },
    }));

    return {
      ...voucherRaw,
      materialDetails: mappedDetails,
      preinboundDetails: mappedDetails,
    };
  }

  // ==========================================
  // UPDATE VOUCHER OVERVIEW (Atomic Bulk Change)
  // ==========================================

  async updateVoucherOverview(id: number, dto: UpdateVoucherOverviewDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const vRepo = queryRunner.manager.getRepository(Preinbound);
      const pdRepo = queryRunner.manager.getRepository(PreinboundDetail);

      const voucher = await vRepo.findOne({ where: { preinboundId: id } });
      if (!voucher) throw new NotFoundException(`Preinbound #${id} not found`);

      const touchedIds: number[] = [
        ...(dto.breakdown?.update?.map((u) => u.id) ?? []),
        ...(dto.breakdown?.delete ?? []),
      ];

      if (touchedIds.length > 0) {
        const locked = await this.inboundDetailRepo
          .createQueryBuilder("idd")
          .select("DISTINCT idd.preinbound_detail_id", "preinboundDetailId")
          .where("idd.preinbound_detail_id IN (:...ids)", { ids: touchedIds })
          .getRawMany();

        if (locked.length > 0) {
          const lockedList = locked.map((l) => l.preinboundDetailId).join(", ");
          throw new ConflictException(
            `Cannot edit or delete preinbound detail(s) [${lockedList}] — they have already been sent for inbound putaway.`,
          );
        }
      }

      if (dto.status !== undefined) voucher.status = dto.status;
      if (dto.orderDate !== undefined) voucher.orderDate = dto.orderDate;
      if (dto.currentStep !== undefined) voucher.currentStep = dto.currentStep;
      await vRepo.save(voucher);

      const matRepo = queryRunner.manager.getRepository(Material);
      let hasPendingQcChange = false;

      if (dto.breakdown?.create?.length) {
        hasPendingQcChange = true;
        const existingDetails = await pdRepo.find({
          where: { preinboundId: id },
          select: ["itemNo"],
        });
        let maxItemNum = existingDetails.reduce((max, d) => {
          const parsed = Number.parseInt(String(d.itemNo || "0"), 10);
          return Number.isFinite(parsed) && parsed > max ? parsed : max;
        }, 0);

        const createMatIds = [
          ...new Set(
            dto.breakdown.create
              .map((item: any) => item.matId)
              .filter((mId): mId is number => mId != null),
          ),
        ];
        const createMats = createMatIds.length
          ? await matRepo.findBy({ matId: In(createMatIds) })
          : [];
        const createMatMap = new Map(createMats.map((m) => [m.matId, m]));

        const entities = dto.breakdown.create.map((item: any) => {
          const matchedMat = item.matId ? createMatMap.get(Number(item.matId)) : undefined;
          let resolvedItemNo = item.itemNo ? String(item.itemNo).trim() : "";
          if (!resolvedItemNo) {
            maxItemNum += 10;
            resolvedItemNo = String(maxItemNum).padStart(6, "0");
          } else {
            const parsed = Number.parseInt(resolvedItemNo, 10);
            if (Number.isFinite(parsed) && parsed > maxItemNum) maxItemNum = parsed;
          }
          const resolvedMatCode = item.materialCode || matchedMat?.matNo || "";
          const resolvedUnit = item.unit || matchedMat?.uom || "KG";
          const resolvedBatch = item.batch ?? item.batchNo ?? "";
          const resolvedQty = Number(item.quantity ?? item.receivedQuantity ?? 0);

          return pdRepo.create({
            preinboundId: id,
            itemNo: resolvedItemNo,
            materialCode: resolvedMatCode,
            quantity: resolvedQty,
            unit: resolvedUnit,
            batch: resolvedBatch,
            matId: item.matId,
            batchNo: resolvedBatch,
            receivedQuantity: resolvedQty,
            qtyToASRS: 0,
            qtyInASRS: 0,
            acceptedQuantity: 0,
            rejectedQuantity: 0,
            qcStatus: QcStatus.PENDING,
            barcodeValue: this.buildBarcode(
              voucher.voucherNo || voucher.inboundDelivery,
              resolvedMatCode || item.matId,
              resolvedBatch,
            ),
          });
        });
        await pdRepo.save(entities);
      }

      if (dto.breakdown?.update?.length) {
        const updateIds = dto.breakdown.update.map((u) => u.id);
        const existing = await pdRepo.findBy({
          preinboundDetailId: In(updateIds),
        });
        const map = new Map(existing.map((e) => [e.preinboundDetailId, e]));

        const updateMatIds = [
          ...new Set(
            dto.breakdown.update
              .map((u: any) => u.matId)
              .filter((mId): mId is number => mId != null),
          ),
        ];
        const updateMats = updateMatIds.length
          ? await matRepo.findBy({ matId: In(updateMatIds) })
          : [];
        const updateMatMap = new Map(updateMats.map((m) => [m.matId, m]));

        for (const change of dto.breakdown.update as any[]) {
          const row = map.get(change.id);
          if (!row)
            throw new NotFoundException(
              `PreinboundDetail #${change.id} not found`,
            );

          if (change.itemNo !== undefined) row.itemNo = change.itemNo;
          if (change.materialCode !== undefined) row.materialCode = change.materialCode;
          if (change.unit !== undefined) row.unit = change.unit;
          if (change.batch !== undefined) {
            row.batch = change.batch;
            row.batchNo = change.batch;
          }
          if (change.matId !== undefined) {
            row.matId = change.matId;
            const matchedMat = updateMatMap.get(Number(change.matId));
            if (matchedMat) {
              if (change.materialCode === undefined) row.materialCode = matchedMat.matNo || "";
              if (change.unit === undefined) row.unit = matchedMat.uom || row.unit;
            }
          }
          if (change.batchNo !== undefined) {
            row.batchNo = change.batchNo;
            if (!row.batch) row.batch = change.batchNo;
          }
          const incomingQty = change.quantity !== undefined ? change.quantity : change.receivedQuantity;
          if (incomingQty !== undefined) {
            const received = Number(incomingQty);
            if (
              received <
              Number(row.qtyToASRS) + Number(row.qtyInASRS)
            ) {
              throw new BadRequestException(
                "Received quantity cannot be lower than pending plus finalized ASRS quantities.",
              );
            }
            if (row.qcStatus !== QcStatus.PENDING) {
              row.qcStatus = QcStatus.PENDING;
              row.acceptedQuantity = 0;
              row.rejectedQuantity = 0;
              row.qcRemarks = null;
              row.qcCheckedBy = null;
              row.qcCheckedAt = null;
              hasPendingQcChange = true;
            }
            row.receivedQuantity = received;
            row.quantity = received;
          }
          row.barcodeValue = this.buildBarcode(
            voucher.voucherNo || voucher.inboundDelivery,
            row.materialCode || row.matId,
            row.batch || row.batchNo,
          );
          await pdRepo.save(row);
        }
      }

      if (dto.breakdown?.delete?.length) {
        await pdRepo
          .createQueryBuilder()
          .delete()
          .where("preinboundDetailId IN (:...ids)", {
            ids: dto.breakdown.delete,
          })
          .andWhere("preinboundId = :id", { id })
          .execute();
      }

      if (
        hasPendingQcChange &&
        dto.currentStep === undefined &&
        voucher.currentStep > InboundStep.QUALITY_CHECK
      ) {
        voucher.currentStep = InboundStep.QUALITY_CHECK;
        await vRepo.save(voucher);
      }

      await queryRunner.commitTransaction();
      return this.getVoucherOverview(id);
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  async advanceToQualityCheck(preinboundId: number): Promise<Preinbound> {
    const voucher = await this.repo.findOne({ where: { preinboundId } });
    if (!voucher) throw new NotFoundException("Preinbound record not found");

    if (voucher.currentStep !== InboundStep.PREINBOUND) {
      throw new BadRequestException("Voucher must be at Preinbound step to advance to Quality Check");
    }

    const materialsCount = await this.detailRepo.count({ where: { preinboundId } });
    if (materialsCount === 0) {
      throw new BadRequestException(
        `Cannot advance Voucher "${voucher.voucherNo}" to Quality Check because it has 0 materials assigned.`,
      );
    }

    voucher.currentStep = InboundStep.QUALITY_CHECK;
    return this.repo.save(voucher);
  }

  // Records a pass/fail/partial/hold decision per material line. Doesn't
  // auto-advance the voucher — an inspector can save partial progress and
  // come back; advanceToPalletization is a separate, explicit action once
  // every line has a non-PENDING/HOLD result.
  //
  // Validation enforced here:
  //  - Voucher must be at QUALITY_CHECK and not already past it (locked).
  //  - PASSED  → acceptedQuantity = receivedQuantity, rejected = 0.
  //  - FAILED  → rejectedQuantity = receivedQuantity, accepted = 0; remarks required.
  //  - PARTIAL → both quantities required, both > 0, sum === receivedQuantity; remarks required.
  //  - HOLD    → treated like PENDING (both quantities 0); remarks required.
  //  - PENDING → both quantities forced to 0.
  async submitQualityCheckResults(preinboundId: number, dto: SubmitQualityCheckDto) {
    const voucher = await this.repo.findOne({ where: { preinboundId } });
    if (!voucher) throw new NotFoundException(`Preinbound #${preinboundId} not found`);

    // Once the voucher has moved past Quality Check, QC decisions become
    // immutable — a line's accepted quantity may already be sitting on a
    // pallet, so silently changing PASSED → FAILED afterward is unsafe.
    if (voucher.currentStep > InboundStep.QUALITY_CHECK) {
      throw new ConflictException(
        `Cannot modify Quality Check results — Voucher "${voucher.voucherNo}" has already advanced past Quality Check.`,
      );
    }
    if (voucher.currentStep !== InboundStep.QUALITY_CHECK) {
      throw new BadRequestException("Voucher must be at Quality Check step to record results.");
    }

    const ids = dto.results.map((r) => r.preinboundDetailId);
    const lines = await this.detailRepo.findBy({ preinboundDetailId: In(ids) });
    const lineMap = new Map(lines.map((l) => [l.preinboundDetailId, l]));

    for (const result of dto.results) {
      const line = lineMap.get(result.preinboundDetailId);
      if (!line || line.preinboundId !== preinboundId) {
        throw new NotFoundException(
          `PreinboundDetail #${result.preinboundDetailId} not found on this voucher`,
        );
      }

      const received = Number(line.receivedQuantity);
      let accepted = 0;
      let rejected = 0;

      switch (result.qcStatus) {
        case QcStatus.PENDING:
          accepted = 0;
          rejected = 0;
          break;

        case QcStatus.HOLD:
          // HOLD is functionally identical to PENDING (blocks advancement,
          // carries no allocatable quantity) — it's a "decided to not
          // decide yet" state, so it still needs a reason on record.
          if (!result.qcRemarks?.trim()) {
            throw new BadRequestException(
              `Remarks are required when placing detail #${line.preinboundDetailId} on Hold.`,
            );
          }
          accepted = 0;
          rejected = 0;
          break;

        case QcStatus.PASSED:
          accepted = received;
          rejected = 0;
          break;

        case QcStatus.FAILED:
          if (!result.qcRemarks?.trim()) {
            throw new BadRequestException(
              `Remarks are required when failing detail #${line.preinboundDetailId}.`,
            );
          }
          accepted = 0;
          rejected = received;
          break;

        case QcStatus.PARTIAL:
          if (!result.qcRemarks?.trim()) {
            throw new BadRequestException(
              `Remarks are required for a partial decision on detail #${line.preinboundDetailId}.`,
            );
          }
          if (result.acceptedQuantity == null || result.rejectedQuantity == null) {
            throw new BadRequestException(
              `Partial decisions require both acceptedQuantity and rejectedQuantity for detail #${line.preinboundDetailId}.`,
            );
          }
          accepted = Number(result.acceptedQuantity);
          rejected = Number(result.rejectedQuantity);
          if (accepted <= 0 || rejected <= 0) {
            throw new BadRequestException(
              `A Partial decision needs a positive accepted AND rejected quantity for detail #${line.preinboundDetailId} — use Pass or Fail if one side is zero.`,
            );
          }
          break;

        default:
          throw new BadRequestException(`Unknown QC status "${result.qcStatus}".`);
      }

     
      if (
        [QcStatus.PASSED, QcStatus.FAILED, QcStatus.PARTIAL].includes(result.qcStatus) &&
        Math.abs(accepted + rejected - received) > 1e-6
      ) {
        throw new BadRequestException(
          `Accepted (${accepted}) + Rejected (${rejected}) must equal Received Quantity (${received}) for detail #${line.preinboundDetailId}.`,
        );
      }

      line.qcStatus = result.qcStatus;
      line.acceptedQuantity = accepted;
      line.rejectedQuantity = rejected;
      if (result.qcRemarks !== undefined) line.qcRemarks = result.qcRemarks;
      if (dto.qcCheckedBy) line.qcCheckedBy = dto.qcCheckedBy;
      line.qcCheckedAt = new Date();
    }
    await this.detailRepo.save(lines);

    return this.getVoucherOverview(preinboundId);
  }


  // ==========================================
  // WORKFLOW STEP ADVANCEMENT
  // ==========================================

async advanceToPalletization(preinboundId: number): Promise<Preinbound> {
    const voucher = await this.repo.findOne({ where: { preinboundId } });
    if (!voucher) throw new NotFoundException("Preinbound record not found");

    if (voucher.currentStep !== InboundStep.QUALITY_CHECK) {
      throw new BadRequestException(
        "Voucher must complete Quality Check before advancing to Palletization",
      );
    }

    // HOLD is treated exactly like PENDING — both block advancement.
    const undecidedCount = await this.detailRepo.count({
      where: { preinboundId, qcStatus: In([QcStatus.PENDING, QcStatus.HOLD]) },
    });
    if (undecidedCount > 0) {
      throw new BadRequestException(
        `Cannot advance Voucher "${voucher.voucherNo}" — ${undecidedCount} material line(s) still pending or on hold.`,
      );
    }

    const { totalAccepted } = await this.detailRepo
      .createQueryBuilder("pd")
      .select("SUM(pd.acceptedQuantity)", "totalAccepted")
      .where("pd.preinboundId = :preinboundId", { preinboundId })
      .getRawOne();

    if (!Number(totalAccepted || 0)) {
      throw new BadRequestException(
        `Cannot advance Voucher "${voucher.voucherNo}" — every material line failed Quality Check; nothing is eligible for palletization.`,
      );
    }

    voucher.currentStep = InboundStep.PALLETIZATION;
    return this.repo.save(voucher);
  }

  async completePutawayWorkflow(preinboundId: number): Promise<Preinbound> {
    const voucher = await this.repo.findOne({ where: { preinboundId } });
    if (!voucher) throw new NotFoundException("Preinbound record not found");
    throw new BadRequestException(
      "Voucher-level putaway completion is disabled. Finalize the individual pallet run instead.",
    );
  }

  // ==========================================
  // MATERIAL PUTAWAY LOG RUN HISTORY
  // ==========================================

  async getMaterialPutawayHistory(preinboundDetailId: number): Promise<any[]> {
    const rows = await this.inboundDetailRepo
      .createQueryBuilder("idd")
      .innerJoin("inbound", "ib", "ib.inboundId = idd.inbound_id")
      .select([
        "idd.inboundDetailId  AS inboundDetailId",
        "idd.preinboundDetailId AS preinboundDetailId",
        "idd.quantity         AS quantity",
        "idd.scannedAt        AS scannedAt",
        "ib.inboundId         AS inboundId",
        "ib.palletId          AS palletId",
        "ib.locationId        AS locationId",
        "idd.voucherNo        AS voucherNo",
        "ib.status            AS status",
        "ib.createdOn         AS createdOn",
      ])
      .where("idd.preinbound_detail_id = :id", { id: preinboundDetailId })
      .orderBy("idd.scannedAt", "DESC")
      .getRawMany();

    const locationIds = [
      ...new Set(rows.map((row) => Number(row.locationId)).filter(Boolean)),
    ];
    const locations = locationIds.length
      ? await this.locationRepo.findBy({ locationId: In(locationIds) })
      : [];
    const locationMap = new Map(
      locations.map((location) => [location.locationId, location.locationCode]),
    );
    return rows.map((row) => ({
      ...row,
      locationId: row.locationId ? Number(row.locationId) : null,
      storageLocation: row.locationId
        ? locationMap.get(Number(row.locationId)) ?? null
        : null,
    }));
  }

  // ==========================================
  // PUTAWAY EXECUTION OVERVIEW
  // ==========================================

  async getPutawayExecutionOverview(inboundId: number): Promise<any> {
    const palletHeader = await this.inboundRepo.findOne({
      where: { inboundId },
    });
    if (!palletHeader)
      throw new NotFoundException(
        `Inbound pallet run context #${inboundId} not found`,
      );

    const rows = await this.inboundDetailRepo
      .createQueryBuilder("idd")
      .innerJoin("inbound", "ib", "ib.inboundId = idd.inbound_id")
      .leftJoin(Material, "m", "m.matId = idd.mat_id")
      .select([
        "idd.inboundDetailId  AS inboundDetailId",
        "idd.preinboundDetailId AS preinboundDetailId",
        "idd.matId            AS matId",
        "idd.batchNo          AS batchNo",
        "idd.quantity         AS quantity",
        "idd.scannedAt        AS scannedAt",
        "idd.voucherNo        AS voucherNo",
        "ib.inboundId         AS inboundId",
        "ib.palletId          AS palletId",
        "m.desc                 AS matDesc",
        "m.matType              AS matType",
        "m.uom                  AS uom",
        "m.matNo                AS matNo",
        "m.matCategory          AS matCategory",
      ])
      .where("ib.inboundId = :inboundId", { inboundId })
      .orderBy("idd.scannedAt", "DESC")
      .getRawMany();

    const mappedDetails = rows.map((row) => ({
      inboundDetailId: row.inboundDetailId,
      preinboundDetailId: row.preinboundDetailId,
      matId: row.matId,
      batchNo: row.batchNo || "—",
      quantity: Number(row.quantity),
      scannedAt: row.scannedAt,
      voucherNo: row.voucherNo,
      matData: {
        matId: row.matId,
        matNo: row.matNo || "",
        matCategory: row.matCategory || "",
        desc: row.matDesc || "—",
        matType: row.matType || "—",
        uom: row.uom || "—",
      },
    }));

    const location = palletHeader.locationId
      ? await this.locationRepo.findOne({
          where: { locationId: palletHeader.locationId },
        })
      : null;

    const pallet = await this.palletRepo.findOne({
      where: { id: palletHeader.palletId },
    });

    return {
      inboundId: palletHeader.inboundId,
      palletId: palletHeader.palletId,
      palletCode: pallet?.palletCode ?? null,
      locationId: palletHeader.locationId,
      storageLocation: location?.locationCode ?? null,
      status: palletHeader.status,
      remarks: palletHeader.remarks,
      createdBy: palletHeader.createdBy,
      createdOn: palletHeader.createdOn,
      inboundDetails: mappedDetails,
    };
  }

  // ==========================================
  // PALLET OPERATION FINALIZATION (PATCH ENDPOINT)
  // ==========================================

  private async finalizePalletWorkflowLegacy(inboundId: number): Promise<Inbound> {
    const pallet = await this.inboundRepo.findOne({
      where: { inboundId },
      relations: ["inboundDetails"],
    });
    if (!pallet)
      throw new NotFoundException(`Pallet entry #${inboundId} not found`);

    if (pallet.status !== InboundStatus.SUBMITTED) {
      throw new BadRequestException(
        "Only submitted pallets currently in Putaway execution can be finalized.",
      );
    }

    pallet.status = InboundStatus.COMPLETED;
    const savedPallet = await this.inboundRepo.save(pallet);

    for (const detail of pallet.inboundDetails) {
      if (!detail.preinboundDetailId) continue;
      await this.detailRepo.increment(
        { preinboundDetailId: detail.preinboundDetailId },
        "qtyInASRS",
        Number(detail.quantity),
      );
    }

    await this.palletRepo.update(
      { id: pallet.palletId },
      { palletStatus: PalletStatus.EMPTY, currentWeight: 0 },
    );

    const localizedVouchers = [
      ...new Set(pallet.inboundDetails.map((d) => d.voucherNo)),
    ];
    for (const vNo of localizedVouchers) {
      const parentVoucher = await this.repo.findOne({
        where: { voucherNo: vNo },
      });
      if (!parentVoucher || parentVoucher.currentStep !== InboundStep.PUTAWAY) {
        continue;
      }

      const otherOpenPalletsCount = await this.inboundRepo
        .createQueryBuilder("ib")
        .innerJoin("ib.inboundDetails", "idd")
        .where("idd.voucherNo = :vNo", { vNo })
        .andWhere("ib.inboundId != :inboundId", { inboundId: pallet.inboundId })
        .andWhere("ib.status IN (:...openStatuses)", {
          openStatuses: [InboundStatus.OPEN, InboundStatus.SUBMITTED],
        })
        .getCount();

      void otherOpenPalletsCount;
    }

    return savedPallet;
  }

  async finalizePalletWorkflow(inboundId: number): Promise<Inbound> {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    try {
      const inboundRepo = runner.manager.getRepository(Inbound);
      const sourceRepo = runner.manager.getRepository(PreinboundDetail);
      const palletRepo = runner.manager.getRepository(Pallet);
      const pallet = await inboundRepo.findOne({
        where: { inboundId },
        relations: ["inboundDetails"],
      });
      if (!pallet) {
        throw new NotFoundException(`Pallet entry #${inboundId} not found`);
      }
      if (pallet.status !== InboundStatus.SUBMITTED) {
        throw new BadRequestException(
          "Only submitted pallets currently in Putaway execution can be finalized.",
        );
      }

      const sourceIds = pallet.inboundDetails
        .map((detail) => detail.preinboundDetailId)
        .filter((id): id is number => Boolean(id));
      const sources = sourceIds.length
        ? await sourceRepo.findBy({ preinboundDetailId: In(sourceIds) })
        : [];
      const sourceMap = new Map(
        sources.map((source) => [source.preinboundDetailId, source]),
      );

      for (const detail of pallet.inboundDetails) {
        if (!detail.preinboundDetailId) continue;
        const source = sourceMap.get(detail.preinboundDetailId);
        if (!source) {
          throw new NotFoundException(
            `PreinboundDetail #${detail.preinboundDetailId} not found`,
          );
        }
        const finalizedQuantity = Number(detail.quantity);
        if (Number(source.qtyToASRS) < finalizedQuantity) {
          throw new BadRequestException(
            `Pending ASRS quantity is insufficient for detail #${source.preinboundDetailId}.`,
          );
        }
        source.qtyToASRS = Number(source.qtyToASRS) - finalizedQuantity;
        source.qtyInASRS = Number(source.qtyInASRS) + finalizedQuantity;
      }

      if (sources.length) await sourceRepo.save(sources);
      pallet.status = InboundStatus.COMPLETED;
      const savedPallet = await inboundRepo.save(pallet);
      await palletRepo.update(
      { id: pallet.palletId },
      { palletStatus: PalletStatus.LOADED },
       );
      await runner.commitTransaction();
      return savedPallet;
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
  }

  // =========================================================================
  // ATOMIC PALLET-DRIVEN PUTAWAY WORKFLOW OPERATIONS
  // =========================================================================
async processPalletScan(payload: PalletScanDto) {
  const { scanValue, currentPalletId } = payload;

  const matchedMaterial = await this.detailRepo.findOne({
    where: { barcodeValue: scanValue },
    relations: ['preinbound'],
  });

  if (matchedMaterial) {
    if (!currentPalletId) {
      throw new BadRequestException(
        "An active Pallet ID context target must be set before scanning material items.",
      );
    }

    await this.assertPalletUsable(currentPalletId);

    const voucher = matchedMaterial.preinbound;
    if (!voucher) {
      throw new NotFoundException(
        "Associated master preinbound voucher data parameters are missing.",
      );
    }

    // Only QC-cleared quantity (PASSED / PARTIAL) may ever be scanned onto
    // a pallet. FAILED, PENDING, and HOLD lines are rejected outright.
    this.assertQcClearedForAllocation(matchedMaterial);

    const acceptedQuantity = Number(matchedMaterial.acceptedQuantity || 0);
    const allocatedQuantity = Number(matchedMaterial.qtyToASRS || 0);
    const storedQuantity = Number(matchedMaterial.qtyInASRS || 0);

    const remainingBalance = Math.max(
      0,
      Number((acceptedQuantity - allocatedQuantity - storedQuantity).toFixed(4)),
    );

    if (remainingBalance <= 0) {
      throw new BadRequestException(
        `Material item line has no remaining accepted quantity. Accepted: ${acceptedQuantity}, Pending ASRS: ${allocatedQuantity}, In ASRS: ${storedQuantity}.`,
      );
    }

    return {
      type: "MATERIAL_ADDED",
      palletId: currentPalletId,
      scannedMaterial: {
        preinboundDetailId: matchedMaterial.preinboundDetailId,
        itemNo: matchedMaterial.itemNo || "",
        materialCode: matchedMaterial.materialCode || "",
        matId: matchedMaterial.matId,
        batch: matchedMaterial.batch || matchedMaterial.batchNo || "",
        batchNo: matchedMaterial.batch || matchedMaterial.batchNo || "",
        unit: matchedMaterial.unit || "",
        quantity: remainingBalance,
        voucherNo: voucher.voucherNo || voucher.inboundDelivery,
        inboundDelivery: voucher.inboundDelivery || voucher.voucherNo,
        pbNo: voucher.pbNo,
        voucherType: voucher.type,
        voucherStatus: voucher.status,
      },
    };
  }

  // 2. Fallback: Treat as Pallet Scan
  const palletRecord = await this.findUsablePalletByCode(scanValue);

  const currentPalletItems = await this.inboundDetailRepo
    .createQueryBuilder("idd")
    .innerJoin("inbound", "ib", "ib.inboundId = idd.inbound_id")
    .leftJoin(Material, "m", "m.matId = idd.mat_id")
    .select([
      "idd.inboundDetailId    AS inboundDetailId",
      "idd.preinboundDetailId AS preinboundDetailId",
      "idd.matId              AS matId",
      "idd.batchNo            AS batchNo",
      "idd.quantity           AS quantity",
      "idd.voucherNo          AS voucherNo",
      "m.desc                 AS matDesc",
      "m.uom                  AS uom",
    ])
    .where("ib.pallet_id = :palletId", { palletId: palletRecord.id })
    .andWhere("ib.status = :status", { status: InboundStatus.SUBMITTED })
    .getRawMany();

  return {
    type: "PALLET_CONTEXT",
    palletId: palletRecord.id,
    palletCode: palletRecord.palletCode,
    palletStatus: palletRecord.palletStatus,
    existingItems: currentPalletItems.map((item) => ({
      inboundDetailId: item.inboundDetailId,
      preinboundDetailId: item.preinboundDetailId,
      matId: item.matId,
      batchNo: item.batchNo || "—",
      quantity: Number(item.quantity || 0),
      voucherNo: item.voucherNo,
      matData: {
        shortDesc: item.matDesc || "—",
        desc: item.matDesc || "—",
        uom: item.uom || "—",
      },
    })),
  };
}

async submitPalletExecution(payload: CreatePutawayDto) {
  const { palletId, remarks, items } = payload;

  if (!items || items.length === 0) {
    throw new BadRequestException(
      "Cannot execute submission workflow parameters for an empty item array dataset.",
    );
  }

  await this.assertPalletUsable(palletId);

  const queryRunner = this.dataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const inboundRepository = queryRunner.manager.getRepository(Inbound);
    const inboundDetailRepository =
      queryRunner.manager.getRepository(InboundDetail);
    const preinboundDetailRepository =
      queryRunner.manager.getRepository(PreinboundDetail);
    const palletRepository = queryRunner.manager.getRepository(Pallet);

    let inboundHeader = await inboundRepository.findOne({
      where: { palletId, status: InboundStatus.SUBMITTED },
    });

    if (!inboundHeader) {
      inboundHeader = inboundRepository.create({
        palletId,
        remarks,
        status: InboundStatus.SUBMITTED,
      });
    } else if (remarks) {
      inboundHeader.remarks = remarks;
    }
    const savedHeader = await inboundRepository.save(inboundHeader);

    const detailIds = items.map((item) => item.preinboundDetailId);
    const sourceDetails = await preinboundDetailRepository.findBy({
      preinboundDetailId: In(detailIds),
    });
    const sourceMap = new Map(
      sourceDetails.map((detail) => [detail.preinboundDetailId, detail]),
    );

    for (const item of items) {
      const source = sourceMap.get(item.preinboundDetailId);
      if (!source) {
        throw new NotFoundException(
          `PreinboundDetail #${item.preinboundDetailId} not found`,
        );
      }
      // Belt-and-braces: scan endpoint already filters this, but submit can
      // in principle be called with an arbitrary items array, so re-check.
      this.assertQcClearedForAllocation(source);

      const nextAllocated = Number(source.qtyToASRS) + Number(item.quantity);
      if (
        nextAllocated + Number(source.qtyInASRS) >
        Number(source.acceptedQuantity)
      ) {
        throw new BadRequestException(
          `ASRS allocation exceeds accepted quantity for detail #${source.preinboundDetailId}.`,
        );
      }
      source.qtyToASRS = nextAllocated;
    }
    await preinboundDetailRepository.save(sourceDetails);

    const plainDetails = items.map((item) => ({
      inboundId: savedHeader.inboundId,
      voucherNo: item.voucherNo,
      preinboundDetailId: item.preinboundDetailId ?? null,
      matId: item.matId,
      batchNo: item.batchNo,
      quantity: item.quantity,
    }));

    const childEntities = inboundDetailRepository.create(plainDetails);
    await inboundDetailRepository.save(childEntities);

    const { total } = await inboundDetailRepository
      .createQueryBuilder("idd")
      .select("SUM(idd.quantity)", "total")
      .where("idd.inbound_id = :inboundId", { inboundId: savedHeader.inboundId })
      .getRawOne();

    await palletRepository.update(
      { id: palletId },
      { currentWeight: Number(total || 0) },
    );

    await queryRunner.commitTransaction();
    return {
      success: true,
      message:
        "Pallet execution context saved cleanly under a single parent identifier.",
    };
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}
  async editPutaway(inboundId: number, dto: EditPutawayDto) {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    try {
      const inboundRepo = runner.manager.getRepository(Inbound);
      const detailRepo = runner.manager.getRepository(InboundDetail);
      const sourceRepo = runner.manager.getRepository(PreinboundDetail);
      const inbound = await inboundRepo.findOne({ where: { inboundId } });
      if (!inbound) throw new NotFoundException(`Putaway #${inboundId} not found`);
      if (inbound.status !== InboundStatus.SUBMITTED) {
        throw new BadRequestException("Only submitted putaways can be edited.");
      }

      if (dto.palletId !== undefined) {
        await this.assertPalletUsable(dto.palletId);
        inbound.palletId = dto.palletId;
      }
      if (dto.locationId !== undefined) {
        if (dto.locationId === null) {
          inbound.locationId = null;
        } else {
          const location = await this.locationRepo.findOne({
            where: { locationId: dto.locationId },
          });
          if (!location) {
            throw new NotFoundException(`Location #${dto.locationId} not found`);
          }
          if (
            location.locationStatus === "BLOCKED" ||
            location.locationStatus === "MAINTENANCE"
          ) {
            throw new BadRequestException(
              `Location "${location.locationCode}" is ${location.locationStatus} and cannot be assigned.`,
            );
          }
          inbound.locationId = dto.locationId;
        }
      }
      if (dto.remarks !== undefined) inbound.remarks = dto.remarks;
      await inboundRepo.save(inbound);

      const updateIds = dto.breakdown?.update?.map((item) => item.id) ?? [];
      const deleteIds = dto.breakdown?.delete ?? [];
      const existing = await detailRepo.findBy({
        inboundDetailId: In([...updateIds, ...deleteIds]),
      });
      const existingMap = new Map(existing.map((item) => [item.inboundDetailId, item]));

      for (const change of dto.breakdown?.update ?? []) {
        const row = existingMap.get(change.id);
        if (!row || row.inboundId !== inboundId) {
          throw new NotFoundException(`Putaway detail #${change.id} not found`);
        }
        if (change.quantity !== undefined && row.preinboundDetailId) {
          const source = await sourceRepo.findOne({
            where: { preinboundDetailId: row.preinboundDetailId },
          });
          if (!source) throw new NotFoundException(`PreinboundDetail #${row.preinboundDetailId} not found`);
          this.assertQcClearedForAllocation(source);
          const nextAllocated =
            Number(source.qtyToASRS) - Number(row.quantity) + Number(change.quantity);
          if (
            nextAllocated < 0 ||
            nextAllocated + Number(source.qtyInASRS) >
              Number(source.acceptedQuantity)
          ) {
            throw new BadRequestException(`Invalid ASRS allocation for detail #${source.preinboundDetailId}.`);
          }
          source.qtyToASRS = nextAllocated;
          await sourceRepo.save(source);
          row.quantity = Number(change.quantity);
        }
        if (change.matId !== undefined) row.matId = change.matId;
        if (change.batchNo !== undefined) row.batchNo = change.batchNo;
        if (change.voucherNo !== undefined) row.voucherNo = change.voucherNo;
        await detailRepo.save(row);
      }

      for (const id of deleteIds) {
        const row = existingMap.get(id);
        if (!row || row.inboundId !== inboundId) {
          throw new NotFoundException(`Putaway detail #${id} not found`);
        }
        if (row.preinboundDetailId) {
          await sourceRepo.decrement(
            { preinboundDetailId: row.preinboundDetailId },
            "qtyToASRS",
            Number(row.quantity),
          );
        }
        await detailRepo.delete({ inboundDetailId: id, inboundId });
      }

      for (const item of dto.breakdown?.create ?? []) {
        const source = await sourceRepo.findOne({
          where: { preinboundDetailId: item.preinboundDetailId },
        });
        if (!source) throw new NotFoundException(`PreinboundDetail #${item.preinboundDetailId} not found`);
        this.assertQcClearedForAllocation(source);
        const nextAllocated = Number(source.qtyToASRS) + Number(item.quantity);
        if (
          nextAllocated + Number(source.qtyInASRS) >
          Number(source.acceptedQuantity)
        ) {
          throw new BadRequestException(`ASRS allocation exceeds accepted quantity for detail #${source.preinboundDetailId}.`);
        }
        source.qtyToASRS = nextAllocated;
        await sourceRepo.save(source);
        await detailRepo.save(detailRepo.create({ ...item, inboundId }));
      }

      await runner.commitTransaction();
      return this.getPutawayExecutionOverview(inboundId);
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
  }

  private async deletePutawayLegacy(inboundId: number): Promise<void> {
    const inbound = await this.inboundRepo.findOne({
      where: { inboundId },
      relations: ["inboundDetails"],
    });
    if (!inbound) throw new NotFoundException(`Putaway #${inboundId} not found`);
    for (const detail of inbound.inboundDetails) {
      if (!detail.preinboundDetailId) continue;
      await this.detailRepo.decrement(
        { preinboundDetailId: detail.preinboundDetailId },
        "qtyToASRS",
        Number(detail.quantity),
      );
      if (inbound.status === InboundStatus.COMPLETED) {
        await this.detailRepo.decrement(
          { preinboundDetailId: detail.preinboundDetailId },
          "qtyInASRS",
          Number(detail.quantity),
        );
      }
    }
    await this.inboundRepo.delete({ inboundId });
  }

  async deletePutaway(inboundId: number): Promise<void> {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    try {
      const inboundRepo = runner.manager.getRepository(Inbound);
      const sourceRepo = runner.manager.getRepository(PreinboundDetail);
      const inbound = await inboundRepo.findOne({
        where: { inboundId },
        relations: ["inboundDetails"],
      });
      if (!inbound) {
        throw new NotFoundException(`Putaway #${inboundId} not found`);
      }
      if (inbound.status !== InboundStatus.SUBMITTED) {
        throw new BadRequestException(
          "Completed putaways cannot be deleted. Use a dedicated reversal workflow.",
        );
      }
      for (const detail of inbound.inboundDetails) {
        if (!detail.preinboundDetailId) continue;
        const source = await sourceRepo.findOne({
          where: { preinboundDetailId: detail.preinboundDetailId },
        });
        if (!source) {
          throw new NotFoundException(
            `PreinboundDetail #${detail.preinboundDetailId} not found`,
          );
        }
        const nextPending = Number(source.qtyToASRS) - Number(detail.quantity);
        if (nextPending < 0) {
          throw new BadRequestException(
            `Pending ASRS quantity is inconsistent for detail #${source.preinboundDetailId}.`,
          );
        }
        source.qtyToASRS = nextPending;
        await sourceRepo.save(source);
      }
      await inboundRepo.delete({ inboundId });
      await runner.commitTransaction();
    } catch (error) {
      await runner.rollbackTransaction();
      throw error;
    } finally {
      await runner.release();
    }
  }
}