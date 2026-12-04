import { CommonService } from "./../common/common.service";
import { EventLogService } from "./../event-log/event-log.service";
import {
  BadRequestException,
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import * as crypto from "crypto";
import { url } from "gravatar";
import { Like, Repository } from "typeorm";

import { IGenericMessageBody } from "@starter/api-types";

import { RegisterDto } from "../auth/dto/register.dto";
import { PatchUserDto } from "./dto/patch-user.dto";
import { UserRoles } from "./user-role.entity";
import { PatchRolePermissionDto } from "../roles/dto/patch-role-permission.dto";
import { User } from "./user.entity";
import { PatchUserSubRoleDto } from "./dto/patch-user-subscription-role.dto";
import { Role } from "../roles/entities/role.entity";
import { UserSubRoles } from "./user-subcription.role.entity";
import { updateUserRoleDto } from "./dto/update-user-role.dto";
import { addMoreRoleDto } from "./dto/addMoreRole.dto";
import * as bcrypt from "bcrypt";
import { searchUserDto } from "./dto/searchUser.dto";
import { paginationDto } from "../paginationDto/pagination.dto";
import { resetPasswordDto } from "./dto/resetPassword.dto";
// import { RolesService } from '../roles/roles.service';

/**
 * Users Service
 */
@Injectable()
export class UsersService {
  /**
   * Constructor
   * @param {Repository<User>} userRepository
   * @param {Repository<UserRoles>} userRoleRepository
   *  * @param {Repository<Role>} roleRepository
   
   */
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(UserRoles)
    private readonly userRoleRepository: Repository<UserRoles>,

    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,

    @InjectRepository(UserSubRoles)
    private readonly userSubRolesRepository: Repository<UserSubRoles>,
    private readonly eventLogService: EventLogService,
    private readonly commonService: CommonService
  ) // private readonly rolesService:RolesService

  {}

  /**
   * Fetches users from database by lte<role id>
   * @param {number} lte
   * @returns {Promise<User[]>} data from queried users
   */
  async getAll(query: paginationDto, payload: searchUserDto) {
    const { name } = payload;
    const { page, limit } = query;
    const offset = (page - 1) * limit;

    const [total, active, userData] = await Promise.all([
      this.userRepository.count({
        where: [{ name: Like(`%${name}%`) }, { username: Like(`%${name}%`) }],
      }),
      this.userRepository.count({ where: [{ isActive: true }] }),
      this.userRepository.find({
        where: [{ name: Like(`%${name}%`) }, { username: Like(`%${name}%`) }],
        take: limit,
        skip: offset,
      }),
    ]);

    return { userData: userData, total: total, active: active };
  }

  /**
   * Fetches user from database by UUID
   * @param {number} id
   * @returns {Promise<User>} data from queried user
   */
  get(id: number): Promise<User> {
    return this.userRepository.findOne({ where: { id }, relations: ["roles"] });
  }

  /**
   * Fetches user from database by username
   * @param {string} username
   * @returns {Promise<User>} data from queried user
   */
  getByUsername(username: string): Promise<User> {
    return this.userRepository.findOneBy({ username });
  }
  async getUsernameExist(username: string): Promise<User> {
    const user = await this.userRepository
      .createQueryBuilder("users")
      .addSelect("users.password") // Ensure password is included
      .where("users.username = :username", { username })
      .getOne();

    return user; // Returns null if user doesn't exist
  }

  getByUsernameAndRelation(username: string) {
    return this.userRepository.find({
      where: { username },
      relations: ["roles"],
    });
  }

  /**
   * Fetches user from database by username
   * @param {string} username
   * @returns {Promise<User>} data from queried user
   */
  getByEmail(email: string): Promise<User> {
    return this.userRepository.findOneBy({ email });
  }

  /**
   * Fetches user by username and hashed password
   * @param {string} username
   * @param {string} password
   * @returns {Promise<User>} data from queried user
   */
  getByUsernameAndPass(username: string, password: string): Promise<User> {
    return this.userRepository
      .createQueryBuilder("users")
      .where("users.username = :username and users.password = :password")
      .setParameter("username", username)
      .setParameter(
        "password",
        crypto.createHmac("sha256", password).digest("hex")
      )
      .getOne();
  }

  /**
   * Create a user with RegisterPayload fields
   * @param {RegisterDto} payload user payload
   * @returns {Promise<User>} data from the created user
   */
  async create(payload: RegisterDto): Promise<User> {
    const user = await this.getByUsername(payload.username);

    if (user) {
      throw new NotAcceptableException(
        "The account with the provided username currently exists. Please choose another one."
      );
    }

    // Remark: Default role is set to sudo
    const roles: UserRoles[] = [new UserRoles()];
    await this.userRoleRepository.save(roles);
    const clientId = await this.commonService.getClientId();
    return this.userRepository.save(
      this.userRepository.create({
        ...payload,
        roles,
        clientId: Number(clientId),
        profileImage: url(payload.email, {
          protocol: "http",
          s: "200",
          r: "pg",
          d: "404",
        }),
      })
    );
  }

  /**
   * Edit user data
   * @param {PatchUserDto} payload
   * @returns {Promise<User>} mutated user data
   */
  async edit(id: number, payload: PatchUserDto) {
    const { username } = payload;
    const user = await this.getByUsername(username);
    if (user) {
      // Object.keys(payload).forEach((key) => {
      //   if (key === 'password') {
      //     key = crypto.createHmac('sha256', key).digest('hex');
      //   }
      //   user[key] = payload[key];
      // });
      return await this.userRepository.update({ id }, { ...payload });
    } else {
      throw new BadRequestException(
        "The user with that username does not exist in the system. Please try another username."
      );
    }
  }

  async resetpassowrd(id: number, payload: resetPasswordDto) {
    const { password } = payload;
    const user = await this.get(id);
    if (user) {
      payload["password"] = crypto.createHmac("sha256", password).digest("hex");

      return await this.userRepository.update({ id }, { password: password });
    } else {
      throw new BadRequestException(
        "The user with that username does not exist in the system. Please try another username."
      );
    }
  }

  /**
   * Delete user given a username
   * @param {string} username
   * @returns {Promise<IGenericMessageBody>} whether or not the delete operation was completed
   */
  async delete(username: string): Promise<IGenericMessageBody> {
    const deleted = await this.userRepository.delete({ username });
    if (deleted.affected === 1) {
      return { message: `Deleted ${username} from records` };
    } else {
      throw new BadRequestException(
        `Failed to delete a user by the name of ${username}.`
      );
    }
  }

  /**
   * Create a user with RegisterPayload fields
   * @param {RegisterDto} payload user payload
   * @returns {Promise<User>} data from the created user
   */
  async createByAdmin(payload: RegisterDto, req: any): Promise<User> {
    const user = await this.getByUsername(payload.username);
    const userId = req.user.id;

    if (user) {
      throw new NotAcceptableException(
        "The account with the provided username currently exists. Please choose another one."
      );
    }

    // Remark: Default role is set to sudo
    const roles: UserRoles[] = [new UserRoles()];
    await this.userRoleRepository.save(roles);
    const clientId = await this.commonService.getClientId();

    return this.userRepository.save(
      this.userRepository.create({
        ...payload,
        clientId: Number(clientId),
        roles,
        profileImage: url(payload.email, {
          protocol: "http",
          s: "200",
          r: "pg",
          d: "404",
        }),
        createdBy: userId ? userId : 1,
        updatedBy: userId ? userId : 1,
      })
    );
  }

  /**
   * Assign User Subcription Role  with RegisterPayload fields
   * @param {PatchUserSubRoleDto} payload user payload
   * @returns {Promise<PatchUserSubRoleDto>} data from the assign user subscription
   */
  async assignPermissions(
    patchUserSubRoleDto: PatchUserSubRoleDto,
    req: any
  ): Promise<IGenericMessageBody> {
    const role = await this.roleRepository.findOne({
      where: { id: patchUserSubRoleDto.roleId },
    });
    const user = await this.roleRepository.findOne({
      where: { id: patchUserSubRoleDto.userId },
    });
    if (!role || !user) {
      throw new NotFoundException();
    }

    const userSubRoles = await this.userSubRolesRepository.findOne({
      where: {
        roleId: patchUserSubRoleDto.roleId,
        subId: patchUserSubRoleDto.subId,
      },
    });
    if (userSubRoles) {
      return { message: `Failed to insert a duplicate record` };
    }
    /* You can check if course with given ID exists aswell here in the same way with RoleRepository */

    const queryResult = await this.userSubRolesRepository.save(
      this.userSubRolesRepository.create({
        ...patchUserSubRoleDto,
        createdBy: req.user ? req.user.id : 1,
        updatedBy: req.user ? req.user.id : 1,
      })
    );

    if (queryResult) {
      return { message: `User Subscription Role assigned successfully` };
    } else {
      throw new BadRequestException(
        `Failed to assign permission of roleId ${patchUserSubRoleDto.roleId}.`
      );
    }
  }

  async getActiveUser(): Promise<User[]> {
    return await this.userRepository.find({ where: [{ isActive: true }] });
  }

  async getallUser(): Promise<User[]> {
    return await this.userRepository.find();
  }

  // -------------------------------------- Different ----------------------------------------------

  // ------------------------------------------Update User role Service ---------------------------------------
  // This service updates the user role to an existing role
  async updateUserRole(payload: updateUserRoleDto, id: number) {
    const check = await this.get(id);
    if (!check) {
      throw new NotFoundException("User Not found");
    }
    const checkRole = await this.roleRepository.find({
      where: { name: payload.role },
    });
    if (!checkRole.length) {
      throw new NotFoundException("Enter an existing role");
    }
    const { affected } = await this.userRoleRepository.update(
      { id: check.roles[0].id },
      { role: payload.role }
    );
    if (!affected) {
      throw new BadRequestException("Could Not Update");
    }
    return `User with id: ${id} role has been updated to ${payload.role}`;
  }

  //  -----------------------------------Find Users with same role service---------------------------
  // This service returns the id's of the users with the same role which will be called when role name is updated
  async findUsersWithSameRole(role: string, newRole: string) {
    const usersWithSameRole = await this.userRoleRepository.find({
      where: { role: role },
    });
    if (!usersWithSameRole.length) {
      return;
    }
    for (let i in usersWithSameRole) {
      await this.updateUserRole(
        { role: newRole },
        usersWithSameRole[i].user.id
      );
    }
    return;
  }
  // Find user and update role service end

  // .------------------ add role-------------------
  async assignRole(ids: number, roleName: addMoreRoleDto, req) {
    const { name } = roleName;
    var log = [];
    const user = await this.get(ids);
    if (!user.roles || user.roles.length == 0) {
      for (let i in name) {
        const { role } = name[i];
        if (!role || role.length == 0) {
          return user;
        }
        const newUserRole = this.userRoleRepository.create({ role: role });
        const roleCreated = await this.userRoleRepository.save(newUserRole);
        user.roles.push(roleCreated);
        await this.userRepository.save(user);
        log.push({
          action: "update",
          tableId: roleCreated.id,
          tableName: "user_roles",
          desc: `EmpId=${ids} got the role of ${roleCreated.role}`,
        });
      }
    } else {
      for (let i in user.roles) {
        const { id } = user.roles[i];
        await this.userRoleRepository.delete({ id });
      }
      user.roles = [];
      for (let i in name) {
        const { role } = name[i];
        if (!role || role.length == 0) {
          return user;
        }
        const newUserRole = this.userRoleRepository.create({ role: role });
        const roleCreated = await this.userRoleRepository.save(newUserRole);
        log.push({
          action: "update",
          tableId: roleCreated.id,
          tableName: "user_roles",
          desc: `EmpId=${ids} got the role of ${roleCreated.role}`,
        });
        user.roles.push(roleCreated);
        await this.userRepository.save(user);
      }
    }
    return user;
  }
  /**
   * SET USER REFERSH TOKEN
   * @param refreshToken
   * @param userId
   */
  async setCurrentRefreshToken(refreshToken: string, userId: number) {
    console.log("refreshToken:", refreshToken, userId);
    const currentHashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.userRepository.update(userId, {
      currentHashedRefreshToken,
    });
  }

  /**
   * Get User Refresh Token
   * @param refreshToken
   * @param userId
   * @returns
   */
  async getUserIfRefreshTokenMatches(refreshToken: string, userId: number) {
    const user = await this.get(userId);

    const isRefreshTokenMatching = await bcrypt.compare(
      refreshToken,
      user.currentHashedRefreshToken
    );

    if (isRefreshTokenMatching) {
      return user;
    }
  }

  // search user
  async searchUser(payLoad: searchUserDto) {
    const { name } = payLoad;

    const user = await this.userRepository.find({
      where: [{ name: Like(`%${name}%`) }],
    });
    if (user.length == 0) {
      return "no customer found";
    } else {
      return user;
    }
  }

  // search role

  async searchRole(id: number) {
    var roleData = [];
    const user = await this.get(id);
    const { roles } = user;

    for (let i in roles) {
      const { role } = roles[i];

      const rolePermission = await this.roleRepository.findOne({
        where: { name: role },
        relations: ["permissions"],
      });
      const { permissions } = rolePermission;
      for (let j in permissions) {
        const { subject } = permissions[j];
        roleData.push(subject);
      }
    }
    return roleData;
  }
}
