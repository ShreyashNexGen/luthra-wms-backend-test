import { Injectable } from "@nestjs/common";
import { CreateClientDto } from "./dto/create-client.dto";
// import { UpdateClientDto } from "./dto/filter-client.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { client } from "./entities/client.entity";
import { Repository } from "typeorm";
import { filterClientDto } from "./dto/filter-client.dto";
import { paginationDto } from "../paginationDto/pagination.dto";
import { Like, ILike } from "typeorm";

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(client)
    private clientRepo: Repository<client>
  ) {}

  create(createClientDto: CreateClientDto) {
    const newClient = this.clientRepo.create(createClientDto);
    return this.clientRepo.save(newClient);
  }

  async findAll(payload: filterClientDto, query: paginationDto) {
    const { searchTerm } = payload;
    const { page, limit } = query;
    const offset = (page - 1) * limit;

    const whereCondition = [];

    if (searchTerm) {
      const numericSearch = Number(searchTerm);
      const isNumeric = !isNaN(numericSearch);

      whereCondition.push(
        { clientId: ILike(`%${searchTerm}%`) },
        { clientName: ILike(`%${searchTerm}%`) },
        { status: ILike(`%${searchTerm}%`) }
      );

      if (isNumeric) {
        whereCondition.push({ port: numericSearch });
      }
    }

    const [total, userData] = await Promise.all([
      this.clientRepo.count({ where: whereCondition }),
      this.clientRepo.find({
        where: whereCondition,
        take: limit,
        skip: offset,
        order: { createdAt: "DESC" },
      }),
    ]);

    return { userData, total };
  }

  findOne(id: number) {
    return `This action returns a #${id} client`;
  }

  // update(id: number, updateClientDto: UpdateClientDto) {
  //   return `This action updates a #${id} client`;
  // }

  remove(id: number) {
    return `This action removes a #${id} client`;
  }
}
