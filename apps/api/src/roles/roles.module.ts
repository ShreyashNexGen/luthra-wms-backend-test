import { Module } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CaslFactory } from '../casl/casl.factory';
import { PoliciesGuard } from '../casl/policies.guard';
import { Role } from './entities/role.entity';
import { RolePermissions } from './entities/role-permission.entity';
import { PermissionsModule } from '../permissions/permissions.module';
import { UsersModule } from '../users/users.module';
import { Permission } from '../permissions/entities/permission.entity';
import { EventLogModule } from '../event-log/event-log.module';
import { EventLogService } from '../event-log/event-log.service';
import { EventLog } from '../event-log/entities/event-log.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role,RolePermissions,Permission,EventLog]),
    PermissionsModule,
    UsersModule,
    // EventLogModule
],
  controllers: [RolesController],
  providers: [RolesService,
    EventLogService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    PoliciesGuard,
    CaslFactory,
  ],
  exports: [RolesService]
})
export class RolesModule {}
