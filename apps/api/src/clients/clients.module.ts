import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsService } from './clients.service';
import { ClientsController } from './clients.controller';
import { client } from './entities/client.entity'; // adjust path

@Module({
  imports: [TypeOrmModule.forFeature([client])],
  controllers: [ClientsController],
  providers: [ClientsService],
})
export class ClientsModule {}
