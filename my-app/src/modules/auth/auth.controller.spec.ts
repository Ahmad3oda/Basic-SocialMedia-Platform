/* eslint-disable @typescript-eslint/unbound-method */
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { Queue } from 'bullmq';
import { PrismaService } from 'src/prisma/prisma.service';
import request from 'supertest';
import { SseService } from '../sse/sse.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

describe('AuthController (Integration)', () => {
  let app: INestApplication;
  let authService: AuthService;
  let emailQueue: Queue;

  const mockUser = {
    id: 1,
    email: 'test@example.com',
    password: '$2b$10$cKct2JfxFlInBnFEek6hGu7kS.cD5k07LhTfMT6JlydDItaIAnDZ.',
    refreshToken: 'hashedRefreshToken',
  };

  beforeAll(async () => {
    emailQueue = { add: jest.fn() } as unknown as Queue;

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
          },
        },
        { provide: JwtService, useValue: { signAsync: jest.fn() } },
        { provide: SseService, useValue: { broadcast: jest.fn() } },
        { provide: 'BullQueue_email', useValue: emailQueue },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key) => {
              switch (key) {
                case 'JWT_SECRET':
                  return 'secret';
                case 'JWT_REFRESH_SECRET':
                  return 'refreshSecret';
                case 'JWT_EXPIRES_IN':
                  return '1h';
                case 'JWT_REFRESH_EXPIRES_IN':
                  return '7d';
              }
            }),
          },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    authService = moduleRef.get(AuthService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /auth/register', () => {
    it('should register a new user', async () => {
      const prisma = authService['prismaService'] as any;
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue(mockUser);
      (authService.generateTokens as jest.Mock) = jest
        .fn()
        .mockResolvedValue({ access: 'access', refresh: 'refresh' });
      (authService.saveRefreshToken as jest.Mock) = jest

        .fn()
        .mockResolvedValue(true);

      const dto: RegisterDto = {
        email: 'test@example.com',
        password: 'password123',
        name: 'John',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(dto)
        .expect(201);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: dto.email },
      });
      expect(prisma.user.create).toHaveBeenCalled();
      expect(authService.generateTokens).toHaveBeenCalled();
      expect(authService.saveRefreshToken).toHaveBeenCalled();
      expect(authService['sse'].broadcast).toHaveBeenCalledWith('register', {
        event: 'NEW_REGISTER',
        userId: mockUser.id,
      });
    });

    it('should fail if user already exists', async () => {
      const prisma = authService['prismaService'] as any;
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const dto: RegisterDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(dto)
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    it('should login successfully', async () => {
      const prisma = authService['prismaService'] as any;
      prisma.user.findUnique.mockResolvedValue(mockUser);
      (authService.generateTokens as jest.Mock) = jest
        .fn()

        .mockResolvedValue({ access: 'access', refresh: 'refresh' });
      (authService.saveRefreshToken as jest.Mock) = jest
        .fn()
        .mockResolvedValue(true);
      (authService.sendEmail as jest.Mock) = jest.fn().mockResolvedValue(true);

      const dto: LoginDto = {
        email: mockUser.email,
        password: '123456',
      };

      await request(app.getHttpServer())
        .post('/auth/login')
        .send(dto)
        .expect(201);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: dto.email },
      });
      expect(authService.generateTokens).toHaveBeenCalled();
      expect(authService.saveRefreshToken).toHaveBeenCalled();
      expect(authService.sendEmail).toHaveBeenCalled();
    });

    it('should fail if email not found', async () => {
      const prisma = authService['prismaService'] as any;
      prisma.user.findUnique.mockResolvedValue(null);

      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'nope@test.com', password: '123' })
        .expect(400);
    });

    it('should fail if password is wrong', async () => {
      const prisma = authService['prismaService'] as any;
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        password: '$2b$10$wronghash',
      });

      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: mockUser.email, password: 'wrongpassword' })
        .expect(400);
    });
  });
});
