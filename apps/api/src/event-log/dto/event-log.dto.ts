import { ApiProperty } from "@nestjs/swagger"

export class eventLogDto{

    @ApiProperty()
    userId:number

    @ApiProperty()
    action:string

    @ApiProperty()
    tableId:number

    @ApiProperty()
    tableName:string

    @ApiProperty()
    description:string

}