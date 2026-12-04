import { ApiProperty } from '@nestjs/swagger';
export class CreateActivityGroupPermissionDto {
    @ApiProperty()
    controllerName:string
    @ApiProperty()
    actionName:string
    @ApiProperty()
    serviceName:string
    @ApiProperty()
    displayName:string
}
