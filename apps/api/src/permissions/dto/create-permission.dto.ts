import { UserActionsEnum, UserRolesEnum } from "@starter/api-types";
import { BaseEntity } from "../../common/base-entity";
import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class CreatePermissionDto extends BaseEntity {
  
  @ApiProperty()
  id?: number

  @IsNotEmpty()
  @ApiProperty({required:true})
  action: string;
  
  @IsNotEmpty()
  @ApiProperty({required:true})
  subject: string;

  @IsNotEmpty()
  @ApiProperty({required:true})
 displayName: string;

  @ApiProperty()
  inverted?: boolean;

  @ApiProperty()
  fields?: string;

  @ApiProperty()
  custom_rules?: {userId?: string};
  
  @ApiProperty()
  isActive?: boolean;

}


