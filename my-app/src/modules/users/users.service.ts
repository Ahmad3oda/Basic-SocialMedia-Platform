/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { plainToInstance } from 'class-transformer';
import { PaginatedResponseSerializer } from 'src/dtos/pagination-response.serializer';
import { PrismaService } from 'src/prisma/prisma.service';
import { AssignRolesDto } from './dto/assign-roles.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { GetAllUsersQueryDto } from './dto/get-all-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserSerializer } from './serializer/user.serializer';

@Injectable()
export class UsersService {
  constructor(readonly prismaService: PrismaService) {}

  /**
   * Create a new user
   * @param createUserDto - Data Transfer Object containing user creation data
   * @returns The created user
   * @throws Error if a user with the given email already exists
   */
  async create(createUserDto: CreateUserDto) {
    const dbUser = await this.prismaService.user.findUnique({
      where: { email: createUserDto.email },
    });
    if (dbUser) {
      throw new BadRequestException('User with this email already exists');
    }
    createUserDto.password = await bcrypt.hash(createUserDto.password, 10);
    const user = this.prismaService.user.create({
      data: createUserDto,
    });
    return user;
  }

  /**
   * Retrieve all users
   * @returns An array of all users
   */
  async findAll(
    getAllQueryDto: GetAllUsersQueryDto
  ): Promise<PaginatedResponseSerializer<UserSerializer>> {
    const {
      page = 1,
      limit = 10,
      orderBy = 'createdAt',
      order = 'desc',
      email,
      // filters,
    } = getAllQueryDto;
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};
    // searching
    if (email) {
      where.email = { contains: email };
    }
    // filtering
    // if (filters) {
    //   if (filters.authorId) {
    //     where.authorId = filters.authorId;
    //   }
    //   if (filters.isArchived !== undefined) {
    //     where.isArchived = filters.isArchived;
    //   }
    // }

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.user.findMany({
        where,
        orderBy: { [orderBy]: order },
        skip,
        take: limit,
      }),
      this.prismaService.user.count({ where }),
    ]);

    return new PaginatedResponseSerializer<UserSerializer>(
      getAllQueryDto,
      items,
      total
    );
  }

  /**
   * Retrieve a user by ID
   * @param id - The ID of the user to retrieve
   * @returns The user with the specified ID
   * @throws Error if the user is not found
   */
  async findOne(id: number): Promise<UserSerializer> {
    const user = await this.prismaService.user.findUnique({
      where: { id },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    const retUser = plainToInstance(UserSerializer, user);
    return retUser;
  }

  /**
   * Update a user's information
   * @param id - The ID of the user to update
   * @param updateUserDto - Data Transfer Object containing updated user data
   * @returns The updated user
   * @throws Error if the user is not found
   */
  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.prismaService.user.findUnique({
      where: { id },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    const updatedUser = await this.prismaService.user.update({
      where: { id },
      data: updateUserDto,
    });
    return updatedUser;
  }

  /**
   * Set user roles
   * @param id
   * @param assignRolesDto
   * @returns
   */
  async setRoles(id: number, assignRolesDto: AssignRolesDto) {
    const rolesIds = assignRolesDto.roles;
    // const user = await this.prismaService.user.findUnique({ where: { id } });
    const user = this.prismaService.user.findUnique({ where: { id } });
    if (!user) throw new BadRequestException('User not found');
    try {
      const user = this.prismaService.user.update({
        where: { id },
        data: {
          roles: {
            set: [],
            connect: rolesIds.map((id) => ({ id })),
          },
        },
      });

      return user;
    } catch (e) {
      throw new BadRequestException('One role or more is not found');
    }
  }
  /**
   * Remove a user by ID
   * @param id - The ID of the user to remove
   * @returns The removed user
   * @throws Error if the user is not found
   */
  async remove(id: number) {
    const user = await this.prismaService.user.findUnique({
      where: { id },
    });
    if (!user) {
      throw new BadRequestException('User not found');
    }
    return this.prismaService.user.delete({
      where: { id },
    });
  }
}
