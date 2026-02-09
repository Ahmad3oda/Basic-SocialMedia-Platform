import { getQueueToken } from '@nestjs/bullmq';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { SseService } from '../sse/sse.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwt: any;
  let sse: any;
  let emailQueue: any;
  let config: any;

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };
    jwt = { signAsync: jest.fn() };
    sse = { broadcast: jest.fn() };
    emailQueue = { add: jest.fn() };
    config = { get: jest.fn((key) => key) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
        { provide: SseService, useValue: sse },
        {
          provide: getQueueToken('email'), // <-- THIS is the correct token!
          useValue: emailQueue,
        },
        { provide: ConfigService, useValue: config },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('register', () => {
    const dto = { email: 'a@b.com', password: '123456' };

    it('should register user successfully', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({ id: 1, email: dto.email });
      jwt.signAsync.mockResolvedValue('token');
      prisma.user.update.mockResolvedValue({ id: 1 });

      await service.register(dto);

      expect(prisma.user.create).toHaveBeenCalledWith({
        data: expect.objectContaining({ email: dto.email }),
      });
      expect(sse.broadcast).toHaveBeenCalledWith('register', {
        event: 'NEW_REGISTER',
        userId: 1,
      });
      expect(prisma.user.update).toHaveBeenCalled(); // refresh token saved
    });

    it('should throw if user already exists', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, email: dto.email });

      await expect(service.register(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('login', () => {
    const dto = { email: 'a@b.com', password: '123456' };
    const hashed = bcrypt.hashSync(dto.password, 10);

    it('should login successfully', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: dto.email,
        password: hashed,
      });
      jwt.signAsync.mockResolvedValue('token');
      prisma.user.update.mockResolvedValue({ id: 1 });

      const spySendEmail = jest
        .spyOn(service, 'sendEmail')
        .mockResolvedValue(undefined);

      const tokens = await service.login(dto);

      expect(tokens).toEqual({ access: 'token', refresh: 'token' });
      expect(spySendEmail).toHaveBeenCalled();
    });

    it('should throw if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw if password invalid', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: dto.email,
        password: bcrypt.hashSync('wrong', 10),
      });

      await expect(service.login(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('refreshTokens', () => {
    const refreshToken = 'refreshToken';
    const hashedRefresh = bcrypt.hashSync(refreshToken, 10);

    it('should refresh tokens successfully', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'a@b.com',
        refreshToken: hashedRefresh,
      });
      jwt.signAsync.mockResolvedValue('token');
      prisma.user.update.mockResolvedValue({ id: 1 });

      const tokens = await service.refreshTokens(1, refreshToken);

      expect(tokens).toEqual({ access: 'token', refresh: 'token' });
      expect(prisma.user.update).toHaveBeenCalled(); // refresh token saved
    });

    it('should throw if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.refreshTokens(1, refreshToken)).rejects.toThrow(
        UnauthorizedException
      );
    });

    it('should throw if refresh token invalid', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'a@b.com',
        refreshToken: bcrypt.hashSync('wrong', 10),
      });
      await expect(service.refreshTokens(1, refreshToken)).rejects.toThrow(
        UnauthorizedException
      );
    });
  });

  describe('sendEmail', () => {
    it('should enqueue email', async () => {
      await service.sendEmail('a@b.com', 'hi', 'body');
      expect(emailQueue.add).toHaveBeenCalledWith('email', {
        to: 'a@b.com',
        title: 'hi',
        content: 'body',
      });
    });
  });

  describe('generateTokens', () => {
    it('should return access and refresh tokens', async () => {
      jwt.signAsync
        .mockResolvedValueOnce('access')
        .mockResolvedValueOnce('refresh');

      const tokens = await service.generateTokens({ sub: 1 });
      expect(tokens).toEqual({ access: 'access', refresh: 'refresh' });
      expect(jwt.signAsync).toHaveBeenCalledTimes(2);
    });
  });

  describe('saveRefreshToken', () => {
    it('should hash and save refresh token', async () => {
      prisma.user.update.mockResolvedValue({ id: 1 });
      const ret = await service.saveRefreshToken(1, 'token');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { refreshToken: expect.any(String) },
      });
      expect(ret).toEqual({ id: 1 });
    });
  });

  // Harsh tests: force fails
});
