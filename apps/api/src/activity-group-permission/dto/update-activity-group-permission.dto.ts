import { PartialType } from '@nestjs/mapped-types';
import { CreateActivityGroupPermissionDto } from './create-activity-group-permission.dto';

export class UpdateActivityGroupPermissionDto extends PartialType(CreateActivityGroupPermissionDto) {}
