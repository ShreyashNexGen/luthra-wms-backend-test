import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from "@nestjs/common";
import { ClientsService } from "./clients.service";
import { CreateClientDto } from "./dto/create-client.dto";
import { filterClientDto } from "./dto/filter-client.dto";
import { paginationDto } from "../paginationDto/pagination.dto";
// import { UpdateClientDto } from './dto/filter-client.dto';

@Controller("v1/clients")
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  create(@Body() createClientDto: CreateClientDto) {
    return this.clientsService.create(createClientDto);
  }

  @Post("filter")
  findAll(
    @Body() filterClientData: filterClientDto,
    @Query() paginationData: paginationDto
  ) {
    return this.clientsService.findAll(filterClientData, paginationData);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.clientsService.findOne(+id);
  }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateClientDto: UpdateClientDto) {
  //   return this.clientsService.update(+id, updateClientDto);
  // }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.clientsService.remove(+id);
  }
}
