import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { CategoriesService } from './categories.service';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let prisma: any;
  let cache: any;

  beforeEach(async () => {
    prisma = {
      category: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    cache = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        CategoriesService,
        { provide: PrismaService, useValue: prisma },
        { provide: CACHE_MANAGER, useValue: cache },
      ],
    }).compile();

    service = moduleRef.get(CategoriesService);
  });

  // ---------------- getCachedCategories ----------------
  describe('getCachedCategories', () => {
    it('should return cached categories', async () => {
      cache.get.mockResolvedValue([{ id: 1, name: 'tech' }]);

      const result = await service.getCachedCategories();
      expect(result).toEqual([{ id: 1, name: 'tech' }]);
    });

    it('should return empty array if cache empty', async () => {
      cache.get.mockResolvedValue(null);

      const result = await service.getCachedCategories();
      expect(result).toEqual([]);
    });
  });

  // ---------------- create ----------------
  describe('create', () => {
    it('should throw if category already exists', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: 1 });

      await expect(service.create({ name: 'tech' })).rejects.toThrow(
        BadRequestException
      );
    });

    it('should create category and cache it', async () => {
      prisma.category.findUnique.mockResolvedValue(null);
      prisma.category.create.mockResolvedValue({ id: 1, name: 'tech' });
      cache.get.mockResolvedValue([]);

      const result = await service.create({ name: 'tech' });

      expect(prisma.category.create).toHaveBeenCalled();
      expect(cache.set).toHaveBeenCalledWith('categories', [
        { id: 1, name: 'tech' },
      ]);
      expect(result).toEqual({ id: 1, name: 'tech' });
    });
  });

  // ---------------- findAll ----------------
  describe('findAll', () => {
    it('should return cached categories', async () => {
      cache.get.mockResolvedValue([{ id: 1, name: 'tech' }]);

      const result = await service.findAll();
      expect(result).toEqual([{ id: 1, name: 'tech' }]);
    });

    it('should fetch from DB and cache if not cached', async () => {
      cache.get.mockResolvedValue(null);
      prisma.category.findMany.mockResolvedValue([{ id: 1, name: 'tech' }]);

      const result = await service.findAll();

      expect(cache.set).toHaveBeenCalledWith('categories', [
        { id: 1, name: 'tech' },
      ]);
      expect(result).toEqual([{ id: 1, name: 'tech' }]);
    });
  });

  // ---------------- findOne ----------------
  describe('findOne', () => {
    it('should return cached category', async () => {
      cache.get.mockResolvedValue({ id: 1, name: 'tech' });

      const result = await service.findOne(1);
      expect(result).toEqual({ id: 1, name: 'tech' });
    });

    it('should throw if category not found', async () => {
      cache.get.mockResolvedValue(null);
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1)).rejects.toThrow(BadRequestException);
    });

    it('should fetch category and cache it', async () => {
      cache.get.mockResolvedValue(null);
      prisma.category.findUnique.mockResolvedValue({ id: 1, name: 'tech' });

      const result = await service.findOne(1);

      expect(cache.set).toHaveBeenCalledWith('category:1', {
        id: 1,
        name: 'tech',
      });
      expect(result).toEqual({ id: 1, name: 'tech' });
    });
  });

  // ---------------- update ----------------
  describe('update', () => {
    it('should throw if category not found', async () => {
      cache.get.mockResolvedValue(null);
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.update(1, { name: 'new' })).rejects.toThrow(
        BadRequestException
      );
    });

    it('should update category and cache', async () => {
      cache.get.mockResolvedValue({ id: 1, name: 'old' });
      prisma.category.update.mockResolvedValue({ id: 1, name: 'new' });
      cache.get.mockResolvedValueOnce([]); // for categories list

      const result = await service.update(1, { name: 'new' });

      expect(cache.set).toHaveBeenCalled();
      expect(result).toEqual({ id: 1, name: 'new' });
    });

    it('should NOT call findUnique if category is cached', async () => {
      const cachedCategory = { id: 1, name: 'Old' };
      cache.get.mockResolvedValue(cachedCategory);
      prisma.category.update.mockResolvedValue({
        id: 1,
        name: 'New',
      });

      jest
        .spyOn(service, 'getCachedCategories')
        .mockResolvedValue([{ id: 1, name: 'Old' }]);

      await service.update(1, { name: 'New' });
      expect(prisma.category.findUnique).not.toHaveBeenCalled();
    });

    it('should update category cache and categories list', async () => {
      cache.get.mockResolvedValue({ id: 1, name: 'Old' });
      prisma.category.update.mockResolvedValue({
        id: 1,
        name: 'Updated',
      });

      jest.spyOn(service, 'getCachedCategories').mockResolvedValue([
        { id: 1, name: 'Old' },
        { id: 2, name: 'Other' },
      ]);

      const result = await service.update(1, { name: 'Updated' });
      expect(cache.set).toHaveBeenCalledWith('category:1', result);
      expect(cache.set).toHaveBeenCalledWith('categories', [
        { id: 1, name: 'Updated' },
        { id: 2, name: 'Other' },
      ]);
    });

    it('should throw if category does not exist', async () => {
      cache.get.mockResolvedValue(null);
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.update(1, { name: 'New Name' })).rejects.toThrow(
        BadRequestException
      );

      expect(prisma.category.update).not.toHaveBeenCalled();
    });
  });

  // ---------------- remove ----------------
  describe('remove', () => {
    it('should throw if category not found', async () => {
      prisma.category.findUnique.mockResolvedValue(null);

      await expect(service.remove(1)).rejects.toThrow(BadRequestException);
    });

    it('should delete category and update cache', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: 1 });
      prisma.category.delete.mockResolvedValue({ id: 1 });
      cache.get.mockResolvedValue([{ id: 1 }, { id: 2 }]);

      const result = await service.remove(1);

      expect(cache.del).toHaveBeenCalledWith('category:1');
      expect(cache.set).toHaveBeenCalledWith('categories', [{ id: 2 }]);
      expect(result).toEqual({ id: 1 });
    });
  });
});
