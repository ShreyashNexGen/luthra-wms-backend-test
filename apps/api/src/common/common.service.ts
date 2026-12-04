import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CommonService {
    constructor(private readonly configService: ConfigService) {}

    getClientId() {
        return this.configService.get<string>('CLIENT_ID');
    }

}
