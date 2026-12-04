import { ApiProperty } from "@nestjs/swagger";
import { CreatePermissionDto } from "../../permissions/dto/create-permission.dto";
import { Permission } from "../../permissions/entities/permission.entity";
import { required } from "joi";
import { ArrayNotEmpty, IsNotEmpty } from "class-validator";

export class CreateRoleDto{
  @IsNotEmpty()
  @ApiProperty({required:true, example:"user"})
  name: string;

    @IsNotEmpty()
  @ApiProperty({required:true, example:"Manage"})
  type: string;

  @ApiProperty({required: true,  example: [
    {
      action:"read",
      subject: "MonthDetail",
      displayName: "view Month detail"
    },
    {
      action: "update",
      subject: "Month",
      displayName: "update Month"
    }

   ]

   })

   @IsNotEmpty()
  //  @ArrayNotEmpty()
  permissions: CreatePermissionDto[]
}



