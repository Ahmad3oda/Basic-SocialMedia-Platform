/* eslint-disable @typescript-eslint/no-unused-vars */
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Cache } from 'cache-manager';
import { PaginatedResponseSerializer } from 'src/dtos/pagination-response.serializer';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { GetAllCommentsQueryDto } from './dto/get-all-comments-query.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CommentSerializer } from './serializer/comment.serializer';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prismaService: PrismaService,
    @Inject(CACHE_MANAGER) private redis: Cache
  ) {}

  /**
   * Create a new comment
   * @param createCommentDto - Data Transfer Object for creating a comment
   * @returns The created comment
   */
  async create(createCommentDto: CreateCommentDto) {
    try {
      const comment = await this.prismaService.comment.create({
        data: createCommentDto,
      });

      await this.redis.del(`/v1/posts/popular*`);
      // const ret = { ...comment, ty: 'oiio' };
      return comment;
    } catch (e) {
      // console.log(e);
      throw new BadRequestException('Post or User not found');
    }
  }

  /**
   * Retrieve all comments
   * @returns All comments
   */
  async findAll(
    getAllQueryDto: GetAllCommentsQueryDto
  ): Promise<PaginatedResponseSerializer<CommentSerializer>> {
    const {
      page = 1,
      limit = 10,
      orderBy = 'createdAt',
      order = 'desc',
      content,
      // filters,
    } = getAllQueryDto;
    const skip = (page - 1) * limit;

    const where: Prisma.CommentWhereInput = {};
    // searching
    if (content) {
      where.content = { contains: content };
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
      this.prismaService.comment.findMany({
        where,
        orderBy: { [orderBy]: order },
        skip,
        take: limit,
      }),
      this.prismaService.comment.count({ where }),
    ]);

    return new PaginatedResponseSerializer<CommentSerializer>(
      getAllQueryDto,
      items,
      total
    );
  }

  /**
   * Retrieve a specific comment by ID
   * @param id - The ID of the comment to retrieve
   * @returns The requested comment
   */
  async findOne(id: number) {
    const comment = await this.prismaService.comment.findUnique({
      where: { id },
    });
    if (!comment) {
      throw new BadRequestException('Comment not found');
    }
    return comment;
  }

  /**
   * Update a specific comment by ID
   * @param id - The ID of the comment to update
   * @param updateCommentDto - Data Transfer Object for updating a comment
   * @returns The updated comment
   */
  async update(id: number, updateCommentDto: UpdateCommentDto) {
    const comment = await this.prismaService.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new BadRequestException('Comment not found');
    }

    try {
      const newComment = await this.prismaService.comment.update({
        where: { id },
        data: updateCommentDto,
      });
      return newComment;
    } catch (e) {
      throw new BadRequestException('Invalid Input');
    }
  }

  /**
   * Delete a specific comment by ID
   * @param id - The ID of the comment to delete
   * @returns The deleted comment
   */
  async remove(id: number) {
    const comment = await this.prismaService.comment.findUnique({
      where: { id },
    });

    if (!comment) {
      throw new BadRequestException('Comment not found');
    }
    await this.redis.del(`/v1posts/popular*`);

    return await this.prismaService.comment.delete({
      where: { id },
    });
  }
}
