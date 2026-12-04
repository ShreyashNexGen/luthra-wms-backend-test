import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as moment from 'moment';
import * as crypto from 'crypto';

import { IJWTResponseBody } from '@starter/api-types';

import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { Permission } from '../permissions/entities/permission.entity';

/**
 * Authentication Service
 */
@Injectable()
export class AuthService {
  /**
   * Time in seconds when the token is to expire
   * @type {number}
   */
  private readonly expiration: number;

  /**
   * Constructor
   * @param {JwtService} jwtService jwt service
   * @param {UsersService} usersService users service
   */
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {
    this.expiration = this.configService.get('WEBTOKEN_EXPIRATION_TIME');
  }

  /**
   * Creates a signed jwt token based on User payload
   * @param {User} param dto to generate token from
   * @returns {Promise<IJWTResponseBody>} token body
   */
  async createToken({id, username, name, email}: User, roles?: string[], permissions?: Permission[]): Promise<IJWTResponseBody> {
    return {
      permissions:permissions,
      expiration: this.expiration,
      expirationFormatted: moment()
        .add(this.expiration, 'seconds')
        .format('LLL'),
      token: this.jwtService.sign({
        id,
        username,
        name,
        roles,
        email,
        // permissions
      },
      {
          secret: this.configService.get('WEBTOKEN_EXPIRATION_KEY'),
          expiresIn: `${this.configService.get('WEBTOKEN_EXPIRATION_TIME')}s`
      }),
      refreshToken: this.jwtService.sign({
        id,
        username,
        name,
        roles,
        email,
        // permissions
      },
      {
          secret: this.configService.get('JWT_REFRESH_TOKEN_SECRET'),
          expiresIn: `${this.configService.get('JWT_REFRESH_TOKEN_EXPIRATION_TIME')}s`
      })
    
    };
  }

  /**
   * Validates whether or not the user exists in the database
   * @param {LoginDto} param login payload to authenticate with
   * @returns {Promise<User>} registered user
   */
  async validateUser({ username, password }: LoginDto): Promise<User> {
    const user = await this.usersService.getUsernameExist(username); // Fetch user by username

    if (!user) {
      throw new UnauthorizedException('The username or password you entered is incorrect.');
    }

    const hashedPassword = crypto.createHmac('sha256', password).digest('hex');

    if (user.password !== hashedPassword) {
      throw new UnauthorizedException('The password you entered is incorrect.');
    }

    console.log(`User authenticated successfully!`);
    return user;
  }

   /**
   * Get Refresh Token and cookies
   * @param userId
   * @returns 
   */
    async getCookieWithJwtRefreshToken({id, username, name, email}: User, roles?: string[], permissions?: Permission[]) : Promise<any> {
      /*let payload: any = { };
      payload.id= id;
      payload.username= username;
      payload.name= name;
      payload.roles= roles;
      payload.email= email;
      // payload.permissions=permissions';
      */
      const token = this.jwtService.sign({
        id,
        username,
        name,
        roles,
        email,
        // permissions
      }, {
        secret: this.configService.get('WEBTOKEN_EXPIRATION_KEY'),
        expiresIn: `${this.configService.get('WEBTOKEN_EXPIRATION_TIME')}s`
      });
      return token;
      /*const cookie = `Refresh=${token}; HttpOnly; Path=/; Max-Age=${this.configService.get('JWT_REFRESH_TOKEN_EXPIRATION_TIME')}`;
      return {
        cookie,
        token
      }*/
    }
}
