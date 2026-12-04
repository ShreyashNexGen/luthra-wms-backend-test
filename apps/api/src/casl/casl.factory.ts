
import { Ability, AbilityBuilder, AbilityClass, ExtractSubjectType, InferSubjects } from '@casl/ability';
import { Injectable } from '@nestjs/common';
import { UserActionsEnum } from '@starter/api-types';
import { User } from '../users/user.entity';
import { CreatePermissionDto } from '../permissions/dto/create-permission.dto';
import { mapToClass, parseCondition } from './parsedCondition.function';


export type Subjects = InferSubjects<typeof User>
| "login" | "register"
| "getAllUser" | "getUserById" | "updateUser" | "addUser" 
| "createRole" | "findAllRole" | "findRoleById" | "updateRole" | "assignRole" | "deleteRole" 
| "all"
| "filterLocations" | "statsLocations" | "getLocationById" | "updateLocation"
| "filterPallets" | "statsPallets" | "getPalletById" | "updatePallet" | "addPallet";

  

export type AppAbility = Ability<[UserActionsEnum, Subjects]>;


@Injectable()
export class CaslFactory {
  createForUser(user: User, permission: CreatePermissionDto[]): AppAbility {

    const { can, build } = new AbilityBuilder<AppAbility>(Ability)
    permission.forEach((item) => {
      const parsedConditions = parseCondition(item.custom_rules, user);
      can(item.action as UserActionsEnum, mapToClass(item.subject), parsedConditions);
    });

    return build({
      detectSubjectType: (item) =>
        item.constructor as ExtractSubjectType<Subjects>
    });
  }
}
