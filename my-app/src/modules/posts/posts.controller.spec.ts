import { ClassSerializerInterceptor, INestApplication } from '@nestjs/common';
import { APP_INTERCEPTOR, Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

describe('PostsController (GET /posts/:id)', () => {
  let app: INestApplication;
  let postsService: jest.Mocked<PostsService>;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        {
          provide: PostsService,
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: APP_INTERCEPTOR,
          useFactory: (reflector: Reflector) =>
            new ClassSerializerInterceptor(reflector),
          inject: [Reflector],
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();

    postsService = moduleRef.get(PostsService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return a serialized post', async () => {
    postsService.findOne.mockResolvedValue({
      id: 1,
      content: 'test post',
      authorId: 42,
      categories: [{ name: 'nestjs' }, { name: 'testing' }],
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-02'),
      //   time: '567',
    });

    await request(app.getHttpServer())
      .get('/posts/1')
      .expect(200)
      .expect({
        id: 1,
        content: 'test post',
        authorId: 42,
        categories: ['nestjs', 'testing'],
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      });
  });
});
