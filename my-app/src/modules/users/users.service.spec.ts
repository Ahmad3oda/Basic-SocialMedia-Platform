import { BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserSerializer } from './serializer/user.serializer';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      $transaction: jest.fn(),
    };

    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = moduleRef.get(UsersService);
  });

  describe('create', () => {
    const createDto = {
      email: 'test@example.com',
      password: '123456',
      name: 'Test',
    };

    it('should create a user successfully', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({ id: 1, ...createDto });

      const result = await service.create(createDto);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: createDto.email },
      });
      expect(prisma.user.create).toHaveBeenCalled();
      expect(result).toHaveProperty('id', 1);
    });

    it('should fail if email already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, ...createDto });

      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('findAll', () => {
    it('should return empty array if no users match', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);
      const result = await service.findAll({ email: 'nonexist@test.com' });
      expect(result.items).toEqual([]);
      expect(result.meta.totalItems).toBe(0);
    });
  });

  describe('findOne', () => {
    it('should return a user if exists', async () => {
      const dbUser = { id: 1, email: 'a@test.com', password: '1234' };
      prisma.user.findUnique.mockResolvedValue(dbUser);

      const result = await service.findOne(1);
      expect(result).toEqual(plainToInstance(UserSerializer, dbUser));
    });

    it('should throw if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.findOne(999)).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    const updateDto = { name: 'Updated', password: 'newpass' };

    it('should update user successfully', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'a@test.com' });
      prisma.user.update.mockResolvedValue({ id: 1, ...updateDto });

      const result = await service.update(1, updateDto);
      expect(prisma.user.update).toHaveBeenCalled();
      expect(result).toHaveProperty('name', 'Updated');
    });

    it('should fail if user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.update(999, updateDto)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('setRoles', () => {
    const assignRolesDto = { roles: [1, 2] };

    it('should set roles successfully', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, email: 'a@test.com' });
      prisma.user.update.mockResolvedValue({
        id: 1,
        roles: assignRolesDto.roles,
      });

      await service.setRoles(1, assignRolesDto);
      expect(prisma.user.update).toHaveBeenCalled();
      //   expect(result.).toEqual(assignRolesDto.roles);
    });

    it('should fail if user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.setRoles(999, assignRolesDto)).rejects.toThrow(
        BadRequestException
      ); // i didn't put await.
    });

    it('should fail if role update throws', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1 });
      prisma.user.update.mockRejectedValueOnce(new BadRequestException());
      await expect(service.setRoles(1, assignRolesDto)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('remove', () => {
    it('should remove a user successfully', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1 });
      prisma.user.delete.mockResolvedValue({ id: 1 });

      const result = await service.remove(1);
      expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toHaveProperty('id', 1);
    });

    it('should fail if user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.remove(999)).rejects.toThrow(BadRequestException);
    });
  });
});
