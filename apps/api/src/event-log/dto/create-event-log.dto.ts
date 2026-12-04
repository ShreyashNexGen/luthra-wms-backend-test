import { ApiProperty } from "@nestjs/swagger"

export class CreateEventLogDto {
    
    @ApiProperty()
    tableId:number

    @ApiProperty()
    tableName:string

    @ApiProperty()
    message?:mes[]

    @ApiProperty()
    data:{
        current:cids[]
        update:uids[]
        name?:string
    }
    // @ApiProperty()
    // desc:string
}


export class cids {
    cid:number
}

export class uids {
    uid:number
}

export class mes {
    box:string
}