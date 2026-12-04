import { Global, Module } from '@nestjs/common';

import { CaslFactory } from './casl.factory';
import { AuthenService } from './authen.service';
import { RolesModule } from '../roles/roles.module';
import { PoliciesGuard } from './policies.guard';
import { PermissionsModule } from '../permissions/permissions.module';
import { UsersService } from '../users/users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { UserRoles } from '../users/user-role.entity';
import { UsersModule } from '../users/users.module';
import { Role } from '../roles/entities/role.entity';
import { UserSubRoles } from '../users/user-subcription.role.entity';
import { EventLogService } from '../event-log/event-log.service';
import { EventLog } from '../event-log/entities/event-log.entity';
import { CommonService } from '../common/common.service';
import { ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [RolesModule,  TypeOrmModule.forFeature([User, UserRoles,Role,UserSubRoles,EventLog]), UsersModule],
  providers: [CaslFactory, AuthenService,UsersService,EventLogService,CommonService,ConfigService],
  exports: [CaslFactory, AuthenService],
})
export class CaslModule {}
