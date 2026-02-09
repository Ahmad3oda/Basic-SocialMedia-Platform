import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { CommentsService } from './comments.service';

describe('CommentsService', () => {
  let service: CommentsService;
  let prisma: any;
  let cache: any;

  beforeEach(async () => {
    prisma = {
      comment: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    cache = {
      del: jest.fn(),
      get: jest.fn(),
      set: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        CommentsService,
        { provide: PrismaService, useValue: prisma },
        { provide: CACHE_MANAGER, useValue: cache },
      ],
    }).compile();

    service = moduleRef.get(CommentsService);
  });

  /* ------------------------------------------------------------------ */
  /* CREATE */
  /* ------------------------------------------------------------------ */

  describe('create', () => {
    const dto = { content: 'hello', authorId: 1, postId: 2 };

    it('should create a comment successfully', async () => {
      prisma.comment.create.mockResolvedValue({ id: 1, ...dto });

      const result = await service.create(dto);

      expect(prisma.comment.create).toHaveBeenCalledWith({
        data: dto,
      });
      expect(cache.del).toHaveBeenCalledWith('/v1/posts/popular*');
      expect(result).toEqual({ id: 1, ...dto });
    });

    it('should throw BadRequestException if prisma fails', async () => {
      prisma.comment.create.mockRejectedValue(new Error('FK error'));

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);

      expect(cache.del).not.toHaveBeenCalled();
    });
  });

  /* ------------------------------------------------------------------ */
  /* FIND ALL */
  /* ------------------------------------------------------------------ */

  describe('findAll', () => {
    it('should return paginated comments', async () => {
      prisma.$transaction.mockResolvedValue([[{ id: 1, content: 'x' }], 1]);

      const result = await service.findAll({ page: 1, limit: 10 });

      expect(prisma.$transaction).toHaveBeenCalled();
      expect(result.items.length).toBe(1);
      expect(result.meta.totalItems).toBe(1);
    });

    it('should throw if transaction fails', async () => {
      prisma.$transaction.mockRejectedValue(new Error('DB down'));

      await expect(service.findAll({})).rejects.toThrow();
    });
  });

  /* ------------------------------------------------------------------ */
  /* FIND ONE */
  /* ------------------------------------------------------------------ */

  describe('findOne', () => {
    it('should return comment if exists', async () => {
      prisma.comment.findUnique.mockResolvedValue({ id: 1 });

      const result = await service.findOne(1);

      expect(prisma.comment.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result).toEqual({ id: 1 });
    });

    it('should throw if comment not found', async () => {
      prisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(BadRequestException);
    });

    it('should throw if prisma throws', async () => {
      prisma.comment.findUnique.mockRejectedValue(new Error('DB error'));

      await expect(service.findOne(1)).rejects.toThrow();
    });
  });

  /* ------------------------------------------------------------------ */
  /* UPDATE */
  /* ------------------------------------------------------------------ */

  describe('update', () => {
    const dto = { content: 'updated' };

    it('should update comment successfully', async () => {
      prisma.comment.findUnique.mockResolvedValue({ id: 1 });
      prisma.comment.update.mockResolvedValue({
        id: 1,
        content: 'updated',
      });

      const result = await service.update(1, dto);

      expect(prisma.comment.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: dto,
      });
      expect(result.content).toBe('updated');
    });

    it('should throw if comment not found', async () => {
      prisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.update(1, dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw if update fails', async () => {
      prisma.comment.findUnique.mockResolvedValue({ id: 1 });
      prisma.comment.update.mockRejectedValue(new Error('Invalid input'));

      await expect(service.update(1, dto)).rejects.toThrow(BadRequestException);
    });
  });

  /* ------------------------------------------------------------------ */
  /* REMOVE */
  /* ------------------------------------------------------------------ */

  describe('remove', () => {
    it('should delete comment successfully', async () => {
      prisma.comment.findUnique.mockResolvedValue({ id: 1 });
      prisma.comment.delete.mockResolvedValue({ id: 1 });

      const result = await service.remove(1);

      expect(cache.del).toHaveBeenCalledWith('/v1posts/popular*');
      expect(prisma.comment.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result.id).toBe(1);
    });

    it('should throw if comment not found', async () => {
      prisma.comment.findUnique.mockResolvedValue(null);

      await expect(service.remove(1)).rejects.toThrow(BadRequestException);
    });

    it('should throw if delete fails', async () => {
      prisma.comment.findUnique.mockResolvedValue({ id: 1 });
      prisma.comment.delete.mockRejectedValue(new Error('Delete failed'));

      await expect(service.remove(1)).rejects.toThrow();
    });
  });
});
