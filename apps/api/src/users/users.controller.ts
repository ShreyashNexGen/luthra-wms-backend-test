import { EventLogService } from './../event-log/event-log.service';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Param,
  Patch,
  Request,
  UseGuards,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

import { IGenericMessageBody, UserActionsEnum } from '@starter/api-types';

import { CheckPolicies } from '../casl/check-policies.decorator';
import { PoliciesGuard } from '../casl/policies.guard';
// import { DeleteUserPolicyHandler } from '../casl/policy-handlers';
import { PatchUserDto } from './dto/patch-user.dto';
import { User } from './user.entity';
import { UsersService } from './users.service';
import { RegisterDto } from '../auth/dto/register.dto';
import { PatchUserSubRoleDto } from './dto/patch-user-subscription-role.dto';
import { updateUserRoleDto } from './dto/update-user-role.dto';
import { addMoreRoleDto } from './dto/addMoreRole.dto';
import { AppAbility } from '../casl/casl.factory';
import { searchUserDto } from './dto/searchUser.dto';
import { paginationDto } from '../paginationDto/pagination.dto';
import { resetPasswordDto } from './dto/resetPassword.dto';
import { MailService } from '../mail/mail.service';
import { userEmailDto } from './dto/userEmail.dto';

/**
 * Users Controller
 */
@ApiBearerAuth()
@ApiTags('users')
@Controller('v1/users')
export class UsersController {
  /**
   * Constructor
   * @param usersService
   */
  constructor(private readonly usersService: UsersService,
    private readonly eventLogService: EventLogService,
    private readonly mailService: MailService
    ) {
    }

  /**
   * Retrieves current authenticated user
   * @returns {Promise<User>} queried user data
   */
  @Get('user')
  getUser(@Request() req) {
    return req.user;
  }

  /**
   * Retrieves a all users
   * @param username the user given id to fetch
   * @returns {Promise<User>} queried user data
   */
   @Post()
   @ApiResponse({ status: 200, description: 'Fetch User Request Received' })
   @ApiResponse({ status: 400, description: 'Fetch User Request Failed' })
   @UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "getAllUser")})
   async getUsers(@Query() query:paginationDto, @Body()payload:searchUserDto,@Request() req) {
     const users = await this.usersService.getAll(query,payload);
     if (!users) {
       throw new BadRequestException(
         'The user with that id could not be found.',
       );
     }
     return users;
   }

   
  /**
   * Retrieves a particular user
   * @param username the user given id to fetch
   * @returns {Promise<User>} queried user data
   */
  @Get('id/:id')
  @ApiResponse({ status: 200, description: 'Fetch User Request Received' })
  @ApiResponse({ status: 400, description: 'Fetch User Request Failed' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Read, "getUserById")})
  async getUserById(@Param('id') id: number,@Request() req): Promise<User> {
    const user = await this.usersService.get(id);
    if (!user) {
      throw new BadRequestException(
        'The user with that id could not be found.',
      );
    }
    return user;
  }

  /**
   * Retrieves a particular user
   * @param username the user given username to fetch
   * @returns {Promise<User>} queried user data
   */
  @Get(':username')
  @ApiResponse({ status: 200, description: 'Fetch User Request Received' })
  @ApiResponse({ status: 400, description: 'Fetch User Request Failed' })
  async getUserByUsername(@Param('username') username: string): Promise<User> {
    const user = await this.usersService.getByUsername(username);
    if (!user) {
      throw new BadRequestException(
        'The user with that username could not be found.',
      );
    }
    return user;
  }

  /**
   * Retrieves a particular user
   * @param username the user given email to fetch
   * @returns {Promise<User>} queried user data
   */
   @Get('email/:email')
   @ApiResponse({ status: 200, description: 'Fetch User Request Received' })
   @ApiResponse({ status: 400, description: 'Fetch User Request Failed' })
   async getUserByEmail(@Param('username') email: string): Promise<User> {
     const user = await this.usersService.getByEmail(email);
     if (!user) {
       throw new BadRequestException(
         'The user with that email could not be found.',
       );
     }
     return user;
   }

  /**
   * Edit a user
   * @param {RegisterPayload} payload
   * @returns {Promise<User>} mutated user data
   */
  @Patch(":id")
  @ApiResponse({ status: 200, description: 'Patch User Request Received' })
  @ApiResponse({ status: 400, description: 'Patch User Request Failed' })
  @UseGuards(PoliciesGuard)
  @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Update, "updateUser")})
  async patchUser(@Param("id",ParseIntPipe) id:number,@Body() payload: PatchUserDto){
    return await this.usersService.edit(id,payload);
  }


  /**
   * Removes a user from the database
   * @param {string} username the username to remove
   * @returns {Promise<IGenericMessageBody>} whether or not the user has been deleted
   */
  @Delete(':username')
  @UseGuards(PoliciesGuard)
  // @CheckPolicies(new DeleteUserPolicyHandler())
  @ApiResponse({ status: 200, description: 'Delete User Request Received' })
  @ApiResponse({ status: 400, description: 'Delete User Request Failed' })
  async deleteUserByUsername(
    @Param('username') username: string,
  ): Promise<IGenericMessageBody> {
    return this.usersService.delete(username);
  }

  /**
   * Authentication route to register
   * @param {RegisterDto} payload the registration dto
   */
   @Post('register')
   @ApiResponse({ status: 201, description: 'Registration Completed' })
   @ApiResponse({ status: 400, description: 'Bad Request' })
   @ApiResponse({ status: 401, description: 'Unauthorized' })
   @UseGuards(PoliciesGuard)
   @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Create, "addUser")})
   async register(@Body() payload: RegisterDto, @Request() req) {
     const user = await this.usersService.createByAdmin(payload, req);
     return user;
   }

   /**
   * Authentication route to register
   * @param {RegisterDto} payload the user-subscription-role dto
   */
   @Post('permissions')
    @ApiResponse({ status: 201, description: 'Permissions Completed' })
    @ApiResponse({ status: 400, description: 'Bad Request' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async assignPermissions(@Body() payload: PatchUserSubRoleDto, @Request() req) {
      const user = await this.usersService.assignPermissions(payload, req);
      return user;
    }



    // ------------------------------------------add month----------------------------------
    @Get("active")
    @ApiResponse({ status: 200, description: 'Fetch User Request Received' })
    @ApiResponse({ status: 400, description: 'Fetch User Request Failed' })
    async getActiveUser(): Promise<User[]> {
      const user = await this.usersService.getActiveUser();
     
      return user;
    }

        // ------------------------------------------all user----------------------------------
        @Get("alluser")
        @ApiResponse({ status: 200, description: 'Fetch User Request Received' })
        @ApiResponse({ status: 400, description: 'Fetch User Request Failed' })
        async getAllUser(): Promise<User[]> {
          const user = await this.usersService.getallUser();
         
          return user;
        }

    
// ------------------------------------------ Update user role controller--------------------------------------------
// This controller handles the user role updation request
    @Patch("role/:id")
    @ApiResponse({ status: 200, description: 'Patch User Request Received' })
    @ApiResponse({ status: 400, description: 'Patch User Request Failed' })
    async updateUserRole(@Param("id", ParseIntPipe) id: number,@Body() payload: updateUserRoleDto) {
      return await this.usersService.updateUserRole(payload, id);
    }
// Update user role request controller ended 
  

@Patch("assignrole/:id")
@ApiResponse({ status: 200, description: 'Patch User Request Received' })
@ApiResponse({ status: 400, description: 'Patch User Request Failed' })
@UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Create, "assignRole")})
async assignRole(@Param("id", ParseIntPipe) id: number,@Body() role:addMoreRoleDto, @Request() req) {
  return await this.usersService.assignRole(id,role,req);
}

// search user by name
@Post('search')
@ApiResponse({ status: 201, description: 'Permissions Completed' })
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
async searchUser(@Body() payload: searchUserDto, @Request() req) {
  return    await this.usersService.searchUser(payload);

}
// searchRole
@Get('searchrole/:id')
@ApiResponse({ status: 201, description: 'Permissions Completed' })
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
async searchRole(@Param("id",ParseIntPipe) id: number, @Request() req) {
  return await this.usersService.searchRole(id);

}

// searchRole
@Patch('resetpassword/:id')
@ApiResponse({ status: 201, description: 'Permissions Completed' })
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
@UseGuards(PoliciesGuard)
    @CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Manage, "all")})
async resetpassowrd(@Param("id",ParseIntPipe) id: number,@Body() payload:resetPasswordDto) {

  return await this.usersService.resetpassowrd(id,payload);

}

/**
   * email test
   * @param {RegisterDto} payload the registration dto
   */
@Post('emailtest')
@ApiResponse({ status: 201, description: 'Registration Completed' })
@ApiResponse({ status: 400, description: 'Bad Request' })
@ApiResponse({ status: 401, description: 'Unauthorized' })
//@UseGuards(PoliciesGuard)
//@CheckPolicies((ability: AppAbility) => {return ability.can(UserActionsEnum.Create, "addUser")})
async emailtest(@Body() payload: userEmailDto, @Request() req) {
  const user = await this.mailService.emailTest(payload, req);
  return user;
}





}
