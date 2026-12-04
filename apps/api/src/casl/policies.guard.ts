import { CanActivate, ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { AppAbility, CaslFactory } from './casl.factory';
import { CHECK_POLICIES_KEY } from './check-policies.decorator';
import { PolicyHandler } from './policy-handlers';
import { AuthenService } from './authen.service';
import { ExtractJwt } from 'passport-jwt';

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(private reflector: Reflector, private CaslFactory: CaslFactory,
    @Inject(AuthenService) private autherService: AuthenService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const policyHandlers = this.reflector.get<PolicyHandler[]>( CHECK_POLICIES_KEY,context.getHandler(),) || [];
var permisiion=[]
    const  req  = await context.switchToHttp().getRequest();
    const user = await this.autherService.findUserdetails(req.user.id)
    for(let i in user.roles)
    {
      const tempPer = await this.autherService.findAllUserPermissions(user.roles[i].role)
      for (let j in tempPer)
      {permisiion.push(tempPer[j])}
    }

    const permission = await this.autherService.findAllUserPermissions(user.roles[0].role)
    const ability = this.CaslFactory.createForUser(user, permisiion);
    
    req.ability = ability;
    return policyHandlers.every((handler) =>
      this.execPolicyHandler(handler, ability),
    );
    // return false
  }

  private execPolicyHandler(handler: PolicyHandler, ability:AppAbility) {
    if (typeof handler === 'function') {
      return handler(ability);
    }
    return handler.handle(ability);
  }


}
