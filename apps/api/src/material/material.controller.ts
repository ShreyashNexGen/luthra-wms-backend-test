import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiResponse,
} from "@nestjs/swagger";

import { MaterialService } from "./material.service";
import { CreateMaterialDto } from "./dto/create-material.dto";
import { UpdateMaterialDto } from "./dto/update-material.dto";
import { FilterMaterialDto } from "./dto/filter-material.dto";
import { paginationDto } from "../paginationDto/pagination.dto";
import { searchMatDto } from "./dto/search-mat.dto";

@ApiTags("Material")
@Controller("material")
export class MaterialController {
  constructor(private readonly materialService: MaterialService) {}

  @Post()
  @ApiOperation({ summary: "Create a new material record" })
  @ApiBody({ type: CreateMaterialDto })
  @ApiResponse({ status: 201, description: "Material created successfully." })
  @ApiResponse({ status: 400, description: "Validation failed." })
  create(@Body() createMaterialDto: CreateMaterialDto) {
    return this.materialService.create(createMaterialDto);
  }

  @Post("filter")
  @ApiOperation({ summary: "Paginated and filtered search of materials" })
  @ApiBody({ type: FilterMaterialDto })
  @ApiResponse({
    status: 200,
    description: "Filtered material list retrieved successfully.",
  })
  findAll(@Body() payload: FilterMaterialDto, @Query() query: paginationDto) {
    return this.materialService.findAll(payload, query);
  }

  @Post("search-mat")
  @ApiOperation({
    summary: "Search material options for autocompletes or dropdowns",
  })
  @ApiBody({ type: searchMatDto })
  @ApiResponse({
    status: 200,
    description: "Matching material options returned.",
  })
  searchMaterialOptions(@Body() payload: searchMatDto) {
    return this.materialService.searchMaterialOptions(payload);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a single material by ID" })
  @ApiParam({
    name: "id",
    type: Number,
    description: "Material Primary Key ID",
  })
  @ApiResponse({ status: 200, description: "Material details found." })
  @ApiResponse({ status: 404, description: "Material not found." })
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.materialService.findOne(id);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update an existing material record" })
  @ApiParam({
    name: "id",
    type: Number,
    description: "Material Primary Key ID",
  })
  @ApiBody({ type: UpdateMaterialDto })
  @ApiResponse({ status: 200, description: "Material updated successfully." })
  @ApiResponse({ status: 404, description: "Material not found." })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateMaterialDto: UpdateMaterialDto,
  ) {
    return this.materialService.update(id, updateMaterialDto);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: "Soft-delete or delete a material by ID" })
  @ApiParam({
    name: "id",
    type: Number,
    description: "Material Primary Key ID",
  })
  @ApiResponse({ status: 204, description: "Material deleted successfully." })
  @ApiResponse({ status: 404, description: "Material not found." })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.materialService.remove(id);
  }
}
