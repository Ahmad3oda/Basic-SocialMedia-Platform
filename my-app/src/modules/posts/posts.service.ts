/* eslint-disable @typescript-eslint/no-unused-vars */
import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { plainToInstance } from 'class-transformer';
import { PaginatedResponseSerializer } from 'src/dtos/pagination-response.serializer';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';
import { GetAllPostsQueryDto } from './dto/get-all-posts-query.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostSerializer } from './serializer/post.serializer';

@Injectable()
export class PostsService {
  constructor(private readonly prismaService: PrismaService) {}

  /**
   * @summary - Creates a new post
   * @param createPostDto
   * @returns - The new Create Post
   */
  async create(createPostDto: CreatePostDto): Promise<PostSerializer> {
    const { categories = [], authorId, ...data } = createPostDto;

    // category check
    const dbCategories = await this.prismaService.category.findMany({
      where: { id: { in: categories } },
      select: { id: true },
    });

    if (!dbCategories || categories.length != dbCategories.length) {
      throw new BadRequestException('One or more categories not found');
    }

    try {
      const post = await this.prismaService.post.create({
        data: {
          ...data,
          author: { connect: { id: authorId } },
          ...(categories && {
            categories: {
              connect: categories.map((id) => ({ id })),
            },
          }),
        },
      });
      // const ret = { ...post, time: '567' };
      const ret = plainToInstance(PostSerializer, post);

      return ret;
    } catch (e) {
      throw new BadRequestException('Author not found');
    }
  }

  /**
   * @summary - Find all Posts, including pagination, filtering, ordering and searching
   * @param getAllQueryDto
   * @returns
   */
  async findAll(
    getAllQueryDto: GetAllPostsQueryDto
  ): Promise<PaginatedResponseSerializer<PostSerializer>> {
    const {
      page = 1,
      limit = 10,
      orderBy = 'createdAt',
      order = 'desc',
      content,
      filters,
    } = getAllQueryDto;
    const skip = (page - 1) * limit;

    const where: Prisma.PostWhereInput = {};
    // searching
    if (content) {
      where.content = { contains: content };
    }
    // filtering
    if (filters) {
      if (filters.authorId) {
        where.authorId = filters.authorId;
      }
      if (filters.isArchived !== undefined) {
        where.isArchived = filters.isArchived;
      }
    }

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.post.findMany({
        where,
        orderBy: { [orderBy]: order },
        skip,
        take: limit,
        include: {
          categories: {
            select: {
              name: true,
            },
          },
        },
      }),
      this.prismaService.post.count({ where }),
    ]);

    const serializedItems = plainToInstance(PostSerializer, items, {
      excludeExtraneousValues: true,
    });
    return new PaginatedResponseSerializer<PostSerializer>(
      getAllQueryDto,
      serializedItems,
      total
    );
  }

  /**
   * Find all Posts, including pagination, ordered by popularity (comments)
   * @param page
   * @param limit
   * @returns
   */
  async findPopularPosts(
    getAllQueryDto: GetAllPostsQueryDto
  ): Promise<PaginatedResponseSerializer<PostSerializer>> {
    const { page = 1, limit = 10 } = getAllQueryDto;
    const skip = (page - 1) * limit;

    const [items, total] = await this.prismaService.$transaction([
      this.prismaService.post.findMany({
        skip,
        take: limit,
        orderBy: {
          comments: {
            _count: 'desc',
          },
        },
        include: {
          categories: {
            select: {
              name: true,
            },
          },
          _count: {
            select: { comments: true },
          },
        },
      }),
      this.prismaService.post.count(),
    ]);

    const serializedItems = plainToInstance(PostSerializer, items, {
      excludeExtraneousValues: true,
    });
    return new PaginatedResponseSerializer<PostSerializer>(
      { page, limit },
      serializedItems,
      total
    );
  }

  /**
   *
   * @param id
   * @returns
   */
  async findOne(id: number): Promise<PostSerializer> {
    const post = await this.prismaService.post.findUnique({
      where: { id },
      include: {
        categories: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!post) {
      throw new BadRequestException('Post not found');
    }

    const ret = { ...post, time: '567' };
    const retPost = plainToInstance(PostSerializer, post);
    return retPost;
  }

  /**
   *
   * @param id
   * @param updatePostDto
   * @returns
   */
  async update(
    id: number,
    updatePostDto: UpdatePostDto
  ): Promise<PostSerializer> {
    let post = await this.prismaService.post.findUnique({
      where: { id },
    });
    if (!post) {
      throw new BadRequestException('Post not found');
    }

    // category check
    const { categories, ...postData } = updatePostDto;
    const dbCategories = await this.prismaService.category.findMany({
      where: { id: { in: categories } },
      select: { id: true },
    });

    if (categories?.length != dbCategories.length) {
      throw new BadRequestException('One or more categories not found');
    }
    // update post
    post = await this.prismaService.post.update({
      where: { id },
      data: {
        ...postData,
        ...(categories && {
          categories: {
            connect: categories.map((id) => ({ id })),
          },
        }),
      },
    });
    return post;
  }

  /**
   *
   * @param id
   * @param isArchived
   * @returns
   */
  async archive(id: number, isArchived: boolean) {
    const post = await this.prismaService.post.findUnique({
      where: { id },
    });
    if (!post) {
      throw new BadRequestException('Post not found');
    }

    const newPost = this.prismaService.post.update({
      where: { id },
      data: {
        isArchived,
      },
    });

    return newPost;
  }

  /**
   *
   * @param id
   * @returns
   */
  async remove(id: number) {
    const post = await this.prismaService.post.findUnique({
      where: { id },
    });
    if (!post) {
      throw new BadRequestException('Post not found');
    }
    return this.prismaService.post.delete({
      where: { id },
    });
  }
}
