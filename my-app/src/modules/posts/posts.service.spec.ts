import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PaginatedResponseSerializer } from 'src/dtos/pagination-response.serializer';
import { PrismaService } from 'src/prisma/prisma.service';
import { PostsService } from './posts.service';
import { PostSerializer } from './serializer/post.serializer';

describe('PostsService', () => {
  let service: PostsService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      post: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      category: { findMany: jest.fn() },
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = moduleRef.get(PostsService);
  });

  describe('create', () => {
    const createDto = {
      content: 'test post',
      authorId: 2,
      categories: [5, 6],
    };

    beforeEach(() => {
      // set up the mock for this block
      prisma.category.findMany.mockResolvedValue([{ id: 5 }, { id: 6 }]);

      prisma.post.create.mockResolvedValue({
        id: 1,
        content: 'test post',
        authorId: 2,
        categories: [{ name: 'tech' }, { name: 'nestjs' }],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      });
    });

    it('should create a post successfully', async () => {
      const result = await service.create(createDto);
      expect(result).toEqual({
        id: 1,
        content: 'test post',
        authorId: 2,
        categories: ['tech', 'nestjs'],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      });
    });

    it('should throw if one or more categories do not exist', async () => {
      prisma.category.findMany.mockResolvedValue([{ id: 5 }]);

      const result = service.create(createDto);
      await expect(result).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    let service: PostsService;
    let prisma: any;

    beforeEach(async () => {
      prisma = {
        post: {
          findMany: jest.fn(),
          count: jest.fn(),
        },
        $transaction: jest.fn(),
      };

      const moduleRef = await Test.createTestingModule({
        providers: [PostsService, { provide: PrismaService, useValue: prisma }],
      }).compile();

      service = moduleRef.get(PostsService);
    });

    it('should return paginated posts with default pagination', async () => {
      const mockPosts = [
        {
          id: 1,
          content: 'Hello',
          authorId: 1,
          categories: [{ name: 'tech' }],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 2,
          content: 'World',
          authorId: 2,
          categories: [{ name: 'nestjs' }],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prisma.$transaction.mockResolvedValue([mockPosts, mockPosts.length]);

      const result = await service.findAll({});

      expect(result).toBeInstanceOf(PaginatedResponseSerializer);
      expect(result.items).toHaveLength(2);
      expect(result.items[0]).toBeInstanceOf(PostSerializer);
      expect(result.items[0].categories).toEqual(['tech']);
    });

    it('should apply content search and filters', async () => {
      const mockPosts = [
        {
          id: 1,
          content: 'NestJS',
          authorId: 42,
          categories: [{ name: 'nestjs' }],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      prisma.$transaction.mockResolvedValue([mockPosts, 1]);

      const query = {
        page: 2,
        limit: 5,
        content: 'NestJS',
        filters: { authorId: 42, isArchived: false },
      };

      const result = await service.findAll(query);

      expect(result.items[0].content).toBe('NestJS');
      expect(result.items[0].categories).toEqual(['nestjs']);
    });

    it('should return empty array if no posts found', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      const result = await service.findAll({});

      expect(result.items).toHaveLength(0);
      expect(result.meta.totalItems).toBe(0);
    });
  });

  describe('findOne', () => {
    beforeEach(() => {
      prisma.post.findUnique.mockResolvedValue({
        id: 1,
        content: 'test',
        authorId: 42,
        categories: [{ name: 'tech' }, { name: 'nestjs' }],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
        // extra: 'extra',
      });
    });

    // Testing Serializer
    it('should return serialized post with transformed categories', async () => {
      const result = await service.findOne(1);

      expect(result).toEqual({
        id: 1,
        content: 'test',
        authorId: 42,
        categories: ['tech', 'nestjs'],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      });
    });

    // Post Not Found
    it('should throw if post not found', async () => {
      prisma.post.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(BadRequestException);
    });

    // Call - Success Path
    it('should call prisma with correct query', async () => {
      await service.findOne(1);

      expect(prisma.post.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: {
          categories: {
            select: { name: true },
          },
        },
      });
    });
  });

  describe('update', () => {
    const updateDto = {
      content: 'updated',
      categories: [1, 2],
    };

    it('should update post successfully', async () => {
      prisma.post.findUnique.mockResolvedValue({ where: { id: 1 } });
      prisma.category.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      prisma.post.update.mockResolvedValue({
        id: 1,
        content: 'updated',
        authorId: 42,
        categories: ['tech', 'nestjs'],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      });

      const result = await service.update(1, updateDto);

      expect(prisma.post.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: {
          content: 'updated',
          categories: {
            connect: [{ id: 1 }, { id: 2 }],
          },
        },
      });

      expect(result).toEqual({
        id: 1,
        content: 'updated',
        authorId: 42,
        categories: ['tech', 'nestjs'],
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-02'),
      });
    });

    it('should throw if post not found', async () => {
      prisma.post.findUnique.mockResolvedValue(null);

      await expect(service.update(1, updateDto)).rejects.toThrow(
        'Post not found'
      );
    });

    it('should throw if categories invalid', async () => {
      prisma.post.findUnique.mockResolvedValue({ id: 1 });
      prisma.category.findMany.mockResolvedValue([{ id: 1 }]); // mismatch

      await expect(service.update(1, updateDto)).rejects.toThrow(
        'One or more categories not found'
      );
    });
  });

  describe('archive', () => {
    it('should archive post', async () => {
      prisma.post.findUnique.mockResolvedValue({ id: 1 });
      prisma.post.update.mockResolvedValue({
        id: 1,
        isArchived: true,
      });

      const result = await service.archive(1, true);

      expect(prisma.post.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { isArchived: true },
      });

      expect(result).toEqual({
        id: 1,
        isArchived: true,
      });
    });

    it('should throw if post not found', async () => {
      prisma.post.findUnique.mockResolvedValue(null);

      await expect(service.archive(1, true)).rejects.toThrow('Post not found');
    });
  });

  describe('remove', () => {
    it('should delete post', async () => {
      prisma.post.findUnique.mockResolvedValue({ id: 1 });
      prisma.post.delete.mockResolvedValue({ id: 1 });

      const result = await service.remove(1);

      expect(prisma.post.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });

      expect(result).toEqual({ id: 1 });
    });

    it('should throw if post not found', async () => {
      prisma.post.findUnique.mockResolvedValue(null);

      await expect(service.remove(1)).rejects.toThrow('Post not found');
    });
  });
});
