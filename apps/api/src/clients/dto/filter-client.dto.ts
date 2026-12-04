import { ApiProperty } from "@nestjs/swagger";

export class filterClientDto {
  @ApiProperty()
  searchTerm?: string;
}
