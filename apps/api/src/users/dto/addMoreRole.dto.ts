import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class addMoreRoleDto{
  
  @ApiProperty({required:true, example: "admin"})
  name: role[]
}

export class role{
  role:string
}