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
  SerializeOptions,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOperation } from '@nestjs/swagger';
import { Permissions } from 'src/decorators/permission.decorator';
import { PaginatedResponseSerializer } from 'src/dtos/pagination-response.serializer';
import { Permission } from 'src/enums/permission.enum';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { GetAllCommentsQueryDto } from './dto/get-all-comments-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CommentSerializer } from './serializer/comment.serializer';

@Controller({ path: 'comments', version: '1' })
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  /**
   * @summary Create a new comment
   * @access Protected
   * @route POST /comments
   * @param createCommentDto - Data Transfer Object for creating a comment
   * @returns The created comment
   */
  @ApiOperation({
    summary: 'Create a new comment',
    description: 'Creates a new comment in the system.',
  })
  @ApiCreatedResponse({
    description: 'The comment has been successfully created.',
    type: CreateCommentDto,
  })
  @Permissions(Permission.CREATE_COMMENT)
  @SerializeOptions({ type: CommentSerializer })
  @HttpCode(201)
  @Post()
  create(@Body() createCommentDto: CreateCommentDto) {
    return this.commentsService.create(createCommentDto);
  }

  /**
   * @summary Retrieve all comments
   * @access Public
   * @route GET /comments
   * @returns All comments
   */
  @ApiOperation({
    summary: 'Retrieve all comments',
    description: 'Fetches all comments from the system.',
  })
  @ApiCreatedResponse({
    description: 'A list of all comments.',
    type: [CreateCommentDto],
  })
  @SerializeOptions({ type: PaginatedResponseSerializer<CommentSerializer> })
  @Get()
  findAll(@Query() getAllQueryDto: GetAllCommentsQueryDto) {
    return this.commentsService.findAll(getAllQueryDto);
  }

  /**
   * @summary Retrieve a specific comment by ID
   * @access Public
   * @route GET /comments/:id
   * @param id - The ID of the comment to retrieve
   * @returns The requested comment
   */
  @ApiOperation({
    summary: 'Retrieve a specific comment by ID',
    description: 'Fetches a comment by its unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The requested comment.',
    type: CreateCommentDto,
  })
  @SerializeOptions({ type: CommentSerializer })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.commentsService.findOne(+id);
  }

  /**
   * @summary Update a specific comment by ID
   * @access Protected
   * @route PATCH /comments/:id
   * @param id - The ID of the comment to update
   * @param updateCommentDto - Data Transfer Object for updating a comment
   * @returns The updated comment
   */
  @ApiOperation({
    summary: 'Update a specific comment by ID',
    description: 'Updates a comment by its unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The updated comment.',
    type: CreateCommentDto,
  })
  @SerializeOptions({ type: CommentSerializer })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCommentDto: UpdateCommentDto) {
    return this.commentsService.update(+id, updateCommentDto);
  }

  /**
   * @summary Delete a specific comment by ID
   * @access Protected
   * @route DELETE /comments/:id
   * @param id - The ID of the comment to delete
   * @returns The deleted comment
   */
  @ApiOperation({
    summary: 'Delete a specific comment by ID',
    description: 'Deletes a comment by its unique ID.',
  })
  @ApiCreatedResponse({
    description: 'The deleted comment.',
    type: CreateCommentDto,
  })
  @Permissions(Permission.DELETE_COMMENT)
  @SerializeOptions({ type: CommentSerializer })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.commentsService.remove(+id);
  }
}
