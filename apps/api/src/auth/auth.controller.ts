import { EventLogService } from './../event-log/event-log.service';
import { Body, Controller, Post, Request, UseGuards, Response} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';

import { IJWTResponseBody, UserActionsEnum } from '@starter/api-types';

import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { Public } from './public.decorator';
import { RolesService } from '../roles/roles.service';
import { PoliciesGuard } from '../casl/policies.guard';
import { CheckPolicies } from '../casl/check-policies.decorator';
import { AppAbility } from '../casl/casl.factory';
import { User } from './../users/user.entity';
import { JwtService } from '@nestjs/jwt';

/**
 * Authentication Controller
 */
@ApiTags('authentication')
@Controller('v1/auth')
export class AuthController {
  /**
   * Constructor
   * @param {AuthService} authService authentication service
   * @param {ProfileService} usersService profile service
   */
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly rolesService: RolesService,
    private readonly eventLogService:EventLogService,
    private readonly jwtService:JwtService

  ) {}

  /**
   * Login route to validate and create tokens for users
   * @param {LoginDto} payload the login dto
   */
  @Public()
  @Post('login')
  @ApiResponse({ status: 201, description: 'Login Completed' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  // @UseGuards(PoliciesGuard)
  // @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "login")})
  async login(@Body() payload: LoginDto,@Request() req): Promise<IJWTResponseBody> {
    const user = await this.authService.validateUser(payload);
    const userRole = await this.usersService.getByUsernameAndRelation(payload.username)
    let   roles  = userRole[0].roles.map(data => data.role);
    const role = userRole[0].roles[0].role
    const rolePermission = await this.rolesService.findRolePermission(role)
    req['user']={}
    req.user['id']=user.id
    let tokens:any = await this.authService.createToken(user, roles, rolePermission);
    // console.log('tokens:',tokens)
    // Set Token in Database
    await this.usersService.setCurrentRefreshToken(tokens.refreshToken, user.id);
    return tokens;
  }

  

  /**
   * Authentication route to register
   * @param {RegisterDto} payload the registration dto
   */
  @Public()
  @Post('register')
  @ApiResponse({ status: 201, description: 'Registration Completed' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async register(@Body() payload: RegisterDto) {
    const user = await this.usersService.create(payload);
    return this.authService.createToken(user);
  }

  /**
   * Authentication route to refresh token
   * @param {RegisterDto} payload the registration dto
   */
  //@UseGuards(JwtRefreshGuard)
  @Public()
  @Post('refeshtoken')
  async refresh(@Request() request:Request, @Body() payload: any) {
    const decoded : any = this.jwtService.decode(payload.refreshToken) as IJWTResponseBody;
    //console.log('decoded refresh-payload:',decoded);
    let user = await this.usersService.getUserIfRefreshTokenMatches(payload.refreshToken, decoded.id);
    // GET ALL ROLES
    let   roles  = user.roles.map(data => data.role);
     console.log('All roles for user:',roles);
    const role = user.roles[0].role;
    const rolePermission = await this.rolesService.findRolePermission(role)
    const accessToken = await this.authService.getCookieWithJwtRefreshToken(user, roles, rolePermission);
    return { token:accessToken};
  }
}
