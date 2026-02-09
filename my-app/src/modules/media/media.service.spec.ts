import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaService } from 'src/prisma/prisma.service';
import { MediaService } from './media.service';

describe('MediaService', () => {
  let service: MediaService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      postMedia: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
      profileMedia: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
    };

    const moduleRef = await Test.createTestingModule({
      providers: [MediaService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = moduleRef.get(MediaService);
  });

  // ======================
  // Upload post media
  // ======================
  describe('uploadPostMedia', () => {
    const postMediaDto = { url: 'http://example.com/img.jpg', postId: 1 };

    it('should upload post media successfully', async () => {
      prisma.postMedia.create.mockResolvedValue({ id: 1, ...postMediaDto });
      const result = await service.uploadPostMedia(postMediaDto);
      expect(result).toHaveProperty('id', 1);
      expect(prisma.postMedia.create).toHaveBeenCalledWith({
        data: postMediaDto,
      });
    });

    it('should fail if post does not exist', async () => {
      prisma.postMedia.create.mockRejectedValue(new Error('not found'));
      await expect(service.uploadPostMedia(postMediaDto)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  // ======================
  // Upload profile media
  // ======================
  describe('uploadProfileMedia', () => {
    const profileMediaDto = {
      url: 'http://example.com/avatar.jpg',
      profileId: 1,
    };

    it('should upload profile media successfully', async () => {
      prisma.profileMedia.create.mockResolvedValue({
        id: 1,
        ...profileMediaDto,
      });
      const result = await service.uploadProfileMedia(profileMediaDto);
      expect(result).toHaveProperty('id', 1);
    });

    it('should fail if profile does not exist', async () => {
      prisma.profileMedia.create.mockRejectedValue(new Error('not found'));
      await expect(service.uploadProfileMedia(profileMediaDto)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  // ======================
  // Find all post media
  // ======================
  describe('findAllPostMedia', () => {
    it('should return all post media', async () => {
      prisma.postMedia.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      const result = await service.findAllPostMedia();
      expect(result).toHaveLength(2);
    });

    it('should return empty array if no post media', async () => {
      prisma.postMedia.findMany.mockResolvedValue([]);
      const result = await service.findAllPostMedia();
      expect(result).toEqual([]);
    });
  });

  // ======================
  // Find all profile media
  // ======================
  describe('findAllProfileMedia', () => {
    it('should return all profile media', async () => {
      prisma.profileMedia.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      const result = await service.findAllProfileMedia();
      expect(result).toHaveLength(2);
    });
  });

  // ======================
  // Find one post media
  // ======================
  describe('findOnePostMedia', () => {
    it('should return a post media by id', async () => {
      prisma.postMedia.findUnique.mockResolvedValue({ id: 1 });
      const result = await service.findOnePostMedia(1);
      expect(result).toHaveProperty('id', 1);
    });

    it('should fail if post media not found', async () => {
      prisma.postMedia.findUnique.mockResolvedValue(null);
      await expect(service.findOnePostMedia(999)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  // ======================
  // Find one profile media
  // ======================
  describe('findOneProfileMedia', () => {
    it('should return a profile media by id', async () => {
      prisma.profileMedia.findUnique.mockResolvedValue({ id: 1 });
      const result = await service.findOneProfileMedia(1);
      expect(result).toHaveProperty('id', 1);
    });

    it('should fail if profile media not found', async () => {
      prisma.profileMedia.findUnique.mockResolvedValue(null);
      await expect(service.findOneProfileMedia(999)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  // ======================
  // Remove post media
  // ======================
  describe('removePostMedia', () => {
    it('should remove post media successfully', async () => {
      prisma.postMedia.delete.mockResolvedValue({ id: 1 });
      const result = await service.removePostMedia(1);
      expect(result).toHaveProperty('id', 1);
    });

    it('should fail if post media not found', async () => {
      prisma.postMedia.delete.mockRejectedValue(new Error('not found'));
      await expect(service.removePostMedia(999)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  // ======================
  // Remove profile media
  // ======================
  describe('removeProfileMedia', () => {
    it('should remove profile media successfully', async () => {
      prisma.profileMedia.delete.mockResolvedValue({ id: 1 });
      const result = await service.removeProfileMedia(1);
      expect(result).toHaveProperty('id', 1);
    });

    it('should fail if profile media not found', async () => {
      prisma.profileMedia.delete.mockRejectedValue(new Error('not found'));
      await expect(service.removeProfileMedia(999)).rejects.toThrow(
        BadRequestException
      );
    });
  });
});
