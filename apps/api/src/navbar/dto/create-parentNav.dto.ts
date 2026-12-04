import { ApiProperty } from "@nestjs/swagger";

export class parentNav {

    @ApiProperty()
    routeLink: string;

    @ApiProperty()
    icon: string;

    @ApiProperty()
    label: string;

    @ApiProperty()
    paraId: number;
}
