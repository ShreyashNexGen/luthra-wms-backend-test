import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brackets, Repository } from "typeorm";
import { CreateMaterialDto } from "./dto/create-material.dto";
import { UpdateMaterialDto } from "./dto/update-material.dto";
import { FilterMaterialDto } from "./dto/filter-material.dto";
import { searchMatDto } from "./dto/search-mat.dto";
import { paginationDto } from "../paginationDto/pagination.dto";
import { Material } from "./entities/material.entity";

@Injectable()
export class MaterialService {
  constructor(
    @InjectRepository(Material)
    private readonly materialRepo: Repository<Material>,
  ) {}
  private escapeLike(value: string): string {
    return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
  }

  async create(dto: CreateMaterialDto): Promise<Material> {
    const material = this.materialRepo.create(dto);
    return await this.materialRepo.save(material);
  }

  async findAll(filter: FilterMaterialDto, query: paginationDto) {
    let page = Number(query.page) || 1;
    let limit = Number(query.limit) || 10;
    if (page < 1) page = 1;
    if (limit < 1) limit = 10;
    if (limit > 100) limit = 100; 

    const qb = this.materialRepo.createQueryBuilder("mat");

    if (filter.matId) {
      qb.andWhere("CAST(mat.matId AS CHAR) LIKE :matId", {
        matId: `${this.escapeLike(String(filter.matId))}%`,
      });
    }

    const containsFilters: Array<[string | undefined, string, string]> = [
      [filter.matNo, "matNo", "matNo"],
      [filter.plant, "plant", "plant"],
      [filter.matType, "matType", "matType"],
      [filter.matCategory, "matCategory", "matCategory"],
      [filter.matGroup, "matGroup", "matGroup"],
      [filter.uom, "uom", "uom"],
      [filter.desc, "desc", "desc"],
      [filter.purchasingGroup, "purchasingGroup", "purchasingGroup"],
      [filter.valuationClass, "valuationClass", "valuationClass"],
      [filter.currency, "currency", "currency"],
    ];

    for (const [value, column, param] of containsFilters) {
      if (value) {
        qb.andWhere(`LOWER(mat.${column}) LIKE :${param}`, {
          [param]: `%${this.escapeLike(value.toLowerCase())}%`,
        });
      }
    }

    if (filter.isActive !== undefined && filter.isActive !== null) {
      const isActive =
        typeof filter.isActive === "string"
          ? filter.isActive === "true"
          : Boolean(filter.isActive);
      qb.andWhere("mat.isActive = :isActive", { isActive });
    }

    qb.orderBy("mat.matId", "DESC");
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findOne(matId: number): Promise<Material> {
    if (!Number.isInteger(matId) || matId <= 0) {
      throw new BadRequestException("Invalid material id");
    }
    const data = await this.materialRepo.findOne({ where: { matId } });
    if (!data) throw new NotFoundException("Material not found");
    return data;
  }

  async update(id: number, dto: UpdateMaterialDto): Promise<Material> {
    const material = await this.findOne(id);
    Object.assign(material, dto);
    material.updatedOn = new Date();
    return await this.materialRepo.save(material);
  }

  async remove(id: number): Promise<{ message: string }> {
    const material = await this.findOne(id);
    await this.materialRepo.remove(material);
    return { message: "Deleted successfully" };
  }


  private isNumeric(value: string): boolean {
    return /^\d+$/.test(value.trim());
  }

  async searchMaterialOptions(payload: searchMatDto): Promise<Material[]> {
    const search = String(payload.matDesc ?? "").trim();
    if (!search || search === "NaN" || search.length < 2) return [];

    const term = `%${this.escapeLike(search.toLowerCase())}%`;
    const qb = this.materialRepo.createQueryBuilder("m");

    qb.where(
      new Brackets((sub) => {
        sub
          .where("LOWER(m.matNo) LIKE :term", { term })
          .orWhere("LOWER(m.desc) LIKE :term", { term });

        if (this.isNumeric(search)) {
          sub.orWhere("CAST(m.matId AS CHAR) LIKE :matId", {
            matId: `${this.escapeLike(search)}%`,
          });
        }
      }),
    );

    qb.andWhere("m.isActive = :isActive", { isActive: true });
    qb.orderBy("m.matNo", "ASC");

    return await qb.limit(20).getMany();
  }
}