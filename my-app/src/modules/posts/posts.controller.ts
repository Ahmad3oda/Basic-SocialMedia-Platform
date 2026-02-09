import { CacheInterceptor } from '@nestjs/cache-manager';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  SerializeOptions,
  UseInterceptors,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation } from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from 'src/decorators/is-public.decorator';
import { Permissions } from 'src/decorators/permission.decorator';
import { PaginatedResponseSerializer } from 'src/dtos/pagination-response.serializer';
import { Permission } from 'src/enums/permission.enum';
import { CreatePostDto } from './dto/create-post.dto';
import { GetAllPostsQueryDto } from './dto/get-all-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';
import { PostSerializer } from './serializer/post.serializer';

@Controller({ path: 'posts', version: '1' })
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  /**
   * @summary Create a new post
   * @access Protected
   * @route POST /posts
   * @param createPostDto - Data Transfer Object for creating a post
   * @returns The created post
   * @description This endpoint allows an authenticated user to create a new post by providing the necessary details in the request body.
   */
  @ApiOperation({
    summary: 'Create a Post',
    description: 'Creates a new post in the system.',
  })
  @ApiCreatedResponse({
    description: 'The post has been successfully created.',
    type: PostSerializer,
  })
  @Permissions(Permission.CREATE_POST)
  @SerializeOptions({ type: PostSerializer })
  @HttpCode(201)
  @Post()
  create(@Body() createPostDto: CreatePostDto) {
    return this.postsService.create(createPostDto);
  }

  /**
   * @summary Retrieve all posts
   * @access Public
   * @route GET /posts
   * @returns All posts
   * @description This endpoint retrieves all posts available in the system.
   * It does not require authentication and returns a list of posts.
   * Each post includes details such as content, author, and associated categories.
   */
  @ApiOperation({
    summary: 'Retrieve all posts',
    description: 'Fetches all posts from the system.',
  })
  @ApiCreatedResponse({
    description: 'A list of all posts.',
    type: PaginatedResponseSerializer<PostSerializer>,
  })
  @SerializeOptions({ type: PaginatedResponseSerializer<PostSerializer> })
  @Get()
  @Public()
  findAll(@Query() getAllQueryDto: GetAllPostsQueryDto) {
    return this.postsService.findAll(getAllQueryDto);
  }

  /**
   * @summary Retrieve Popular posts
   * @access Public
   * @route GET /posts/popular
   * @returns All posts sorted by popularity
   * @description This endpoint retrieves all posts available in the system sorted by popularity.
   * It does not require authentication and returns a list of posts.
   * Each post includes details such as content, author, and associated categories.
   */
  @ApiOperation({
    summary: 'Retrieve all posts sorted by popularity',
    description: 'Fetches all posts from the system sorted by popularity.',
  })
  @ApiCreatedResponse({
    description: 'A list of all posts sorted by popularity.',
    type: PaginatedResponseSerializer<PostSerializer>,
  })
  @UseInterceptors(CacheInterceptor)
  // @SerializeOptions({ type: PaginatedResponseSerializer<PostSerializer> })
  @Get('/popular')
  @Public()
  findPopular(
    @Req() req: Request,
    @Query() getAllQueryDto: GetAllPostsQueryDto
  ) {
    const { originalUrl } = req;
    console.log(originalUrl);
    return this.postsService.findPopularPosts(getAllQueryDto);
  }

  /**
   * @summary Retrieve a specific post by ID
   * @access Public
   * @route GET /posts/:id
   * @param id - The ID of the post to retrieve
   * @returns The requested post
   * @description This endpoint retrieves a specific post by its unique identifier.
   */
  @ApiOperation({
    summary: 'Retrieve a specific post by ID',
    description: 'Fetches a post by its unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The requested post.',
    type: PostSerializer,
  })
  @SerializeOptions({ type: PostSerializer })
  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(+id);
  }

  /**
   * @summary Update a specific post by ID
   * @access Protected
   * @route PATCH /posts/:id
   * @param id - The ID of the post to update
   * @param updatePostDto - Data Transfer Object for updating a post
   * @returns The updated post
   * @description This endpoint allows an authenticated user to update an existing post by its unique identifier.
   */
  @ApiOperation({
    summary: 'Update a specific post by ID',
    description: 'Updates a post by its unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The updated post.',
    type: PostSerializer,
  })
  @Patch(':id')
  @SerializeOptions({ type: PostSerializer })
  @Permissions(Permission.EDIT_POST)
  update(@Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.update(+id, updatePostDto);
  }

  /**
   * @summary Archive a specific post by ID
   * @access Protected
   * @route PATCH /posts/:id/?isArchived=true
   * @param id - The ID of the post to delete
   * @param isArchived - The state to be of the post
   * @returns The archived post
   * @description This endpoint allows an authenticated user to archive a post by its unique identifier.
   */
  @ApiOperation({
    summary: 'Archive a specific post by ID',
    description: 'Archives a post by its unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The archive post.',
    type: PostSerializer,
  })
  @Permissions(Permission.EDIT_POST)
  @SerializeOptions({ type: PostSerializer })
  @Patch('archive/:id')
  archive(@Param('id') id: string, @Query('isArchived') isArchived: boolean) {
    return this.postsService.archive(+id, isArchived);
  }

  /**
   * @summary Delete a specific post by ID
   * @access Protected
   * @route DELETE /posts/:id
   * @param id - The ID of the post to delete
   * @returns The deleted post
   * @description This endpoint allows an authenticated user to delete a post by its unique identifier.
   */
  @ApiOperation({
    summary: 'Delete a specific post by ID',
    description: 'Deletes a post by its unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The deleted post.',
    type: PostSerializer,
  })
  @Permissions(Permission.DELETE_POST)
  @SerializeOptions({ type: PostSerializer })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.postsService.remove(+id);
  }
}
