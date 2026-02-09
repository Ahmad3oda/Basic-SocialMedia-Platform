import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  SerializeOptions,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation } from '@nestjs/swagger';
import { PaginatedResponseSerializer } from 'src/dtos/pagination-response.serializer';
import { AssignRolesDto } from './dto/assign-roles.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { GetAllUsersQueryDto } from './dto/get-all-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserSerializer } from './serializer/user.serializer';
import { UsersSseService } from './users-sse.service';
import { UsersService } from './users.service';

@Controller({ path: 'users', version: '1' })
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly usersSseService: UsersSseService
  ) {}

  /**
   * @summary Create a new user
   * @route POST /users
   * @param {CreateUserDto} - Data Transfer Object containing user creation data
   * @returns The created user
   * @description This endpoint creates a new user in the system.
   */
  @ApiOperation({
    summary: 'Create a new user',
    description: 'This endpoint creates a new user in the system.',
  })
  @ApiCreatedResponse({
    description: 'The user has been successfully created.',
    type: UserSerializer,
  })
  @HttpCode(201)
  @SerializeOptions({ type: UserSerializer })
  @Post()
  create(@Body() createUserDto: CreateUserDto): Promise<UserSerializer> {
    const user = this.usersService.create(createUserDto);
    return user;
  }

  /**
   * @summary Retrieve all users
   * @route GET /users
   * @returns An array of all users
   * @description This endpoint retrieves all users from the system.
   */
  @ApiOperation({
    summary: 'Retrieve all users',
    description: 'This endpoint retrieves all users from the system.',
  })
  @ApiCreatedResponse({
    description: 'An array of all users.',
    type: PaginatedResponseSerializer<UserSerializer>,
  })
  @Get()
  @SerializeOptions({ type: PaginatedResponseSerializer<UserSerializer> })
  findAll(@Query() getAllQueryDto: GetAllUsersQueryDto) {
    return this.usersService.findAll(getAllQueryDto);
  }

  /**
   * @summary Retrieve a user by ID
   * @route GET /users/:id
   * @param id - The ID of the user to retrieve
   * @returns The user with the specified ID
   * @description This endpoint retrieves a user by their unique ID.
   */
  @ApiOperation({
    summary: 'Retrieve a user by ID',
    description: 'This endpoint retrieves a user by their unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The user with the specified ID.',
    type: UserSerializer,
  })
  @SerializeOptions({ type: UserSerializer })
  @Get(':id')
  findOne(@Param('id') id: string): Promise<UserSerializer> {
    return this.usersService.findOne(+id);
  }

  /**
   * @summary Update a user's information
   * @route PATCH /users/:id
   * @param id - The ID of the user to update
   * @param updateUserDto - Data Transfer Object containing updated user data
   * @returns The updated user
   * @description This endpoint updates the information of an existing user.
   */
  @ApiOperation({
    summary: "Update a user's information",
    description: 'This endpoint updates the information of an existing user.',
  })
  @ApiCreatedResponse({
    description: 'The user has been successfully updated.',
    type: UserSerializer,
  })
  @Patch(':id')
  @SerializeOptions({ type: UserSerializer })
  update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<UserSerializer> {
    return this.usersService.update(+id, updateUserDto);
  }

  /**
   * @summary Set roles to a user
   * @route PATCH /users/roles/:id
   * @param id - The ID of the user to remove
   * @returns The user
   * @description This endpoint sets roles for specific user by their unique ID.
   */
  @ApiOperation({
    summary: 'Remove a user by ID',
    description:
      'This endpoint removes a user from the system by their unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The user has been successfully removed.',
    type: UserSerializer,
  })
  @Patch('roles/:id')
  @SerializeOptions({ type: UserSerializer })
  assignRoles(
    @Param('id', ParseIntPipe) id: number,
    @Body() rolesDto: AssignRolesDto
  ) {
    const user = this.usersService.setRoles(id, rolesDto);
    this.usersSseService.notifySetRoles(id, rolesDto.roles);
    return user;
  }

  /**
   * @summary Remove a user by ID
   * @route DELETE /users/:id
   * @param id - The ID of the user to remove
   * @returns The removed user
   * @description This endpoint removes a user from the system by their unique ID.
   */
  @ApiOperation({
    summary: 'Remove a user by ID',
    description:
      'This endpoint removes a user from the system by their unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The user has been successfully removed.',
    type: UserSerializer,
  })
  @Delete(':id')
  @SerializeOptions({ type: UserSerializer })
  remove(@Param('id') id: string) {
    return this.usersService.remove(+id);
  }
}
