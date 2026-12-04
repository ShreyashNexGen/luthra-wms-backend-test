import { CreateActivityGroupPermissionDto } from "../../activity-group-permission/dto/create-activity-group-permission.dto"
import { ApiProperty } from '@nestjs/swagger';
export class CreateActivityGroupDto {
   @ApiProperty()
    name:string
    @ApiProperty()
    activity:CreateActivityGroupPermissionDto[]

}

export class ActivityGroupDto{

    fullActivity:CreateActivityGroupDto[]
}
