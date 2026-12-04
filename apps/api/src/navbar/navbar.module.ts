import { Module } from '@nestjs/common';
import { NavbarService } from './navbar.service';
import { NavbarController } from './navbar.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Navbar } from './entities/navbar.entity';
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
import { UserRoles } from '../users/user-role.entity';
import { Role } from '../roles/entities/role.entity';
import { UserSubRoles } from '../users/user-subcription.role.entity';
import { EventLog } from '../event-log/entities/event-log.entity';
import { EventLogService } from '../event-log/event-log.service';
import { CommonService } from '../common/common.service';
import { ConfigService } from '@nestjs/config';

@Module({
  imports:[TypeOrmModule.forFeature([Navbar,User,UserRoles,Role,UserSubRoles,EventLog])],
  controllers: [NavbarController],
  providers: [NavbarService,UsersService,EventLogService,CommonService,ConfigService]
})
export class NavbarModule {}
