import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CaslFactory } from '../casl/casl.factory';
import { PoliciesGuard } from '../casl/policies.guard';
import { UserRoles } from './user-role.entity';
import { User } from './user.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserSubRoles } from './user-subcription.role.entity';
import { Role } from '../roles/entities/role.entity';
import { EventLog } from '../event-log/entities/event-log.entity';
import { EventLogService } from '../event-log/event-log.service';

import { CommonService } from '../common/common.service';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service';

@Module({
  imports: [
    // TypeOrmModule.forFeature([User, UserRoles]),
    TypeOrmModule.forFeature([User, Role,UserRoles,UserSubRoles,EventLog])],
  providers: [
    MailService,
    UsersService,
    CommonService,
    ConfigService,
    EventLogService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    PoliciesGuard,
    CaslFactory,
  ],
  controllers: [UsersController],
  exports: [UsersService]
})
export class UsersModule {}
