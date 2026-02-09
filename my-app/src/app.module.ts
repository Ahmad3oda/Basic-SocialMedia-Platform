/* eslint-disable @typescript-eslint/require-await */
import KeyvRedis from '@keyv/redis';
import { BullModule } from '@nestjs/bullmq';
import { CacheModule } from '@nestjs/cache-manager';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CacheableMemory } from 'cacheable';
import databaseConfig from 'config/database.config';
import jwtConfig from 'config/jwt.config';
import { Keyv } from 'keyv';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GlobalExceptionsFilter } from './filters/global-exception/global-exception.filter';
import { GatewayModule } from './gateways/gateway.module';
import { UserPresenceGateway } from './gateways/user-presence.gateway';
import { JwtAccessGuard } from './guards/jwt/jwt-access.guard';
import { PermissionsGuard } from './guards/permissions/permissions.guard';
import { RequestTimingInterceptor } from './interceptors/request-timing/request-timing.interceptor';
import { LoggerModule } from './logs/logger.module';
import { LoggerMiddleware } from './middlewares/logger/logger.middleware';
import { AuthModule } from './modules/auth/auth.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { CommentsModule } from './modules/comments/comments.module';
import { MediaModule } from './modules/media/media.module';
import { PostsModule } from './modules/posts/posts.module';
import { SseModule } from './modules/sse/sse.module';
import { StreamMediaController } from './modules/stream/stream-media.controller';
import { StreamModule } from './modules/stream/stream.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { EmailModule } from './workers/email.module';
import { TestModule } from './modules/test/test.module';

@Module({
  // .env
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // envFilePath: ['.env', '.local.env'],
      ignoreEnvFile: true,
      load: [databaseConfig, jwtConfig],
      cache: true,
    }),

    // static serving
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    // cache
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        return {
          stores: [
            new Keyv({
              store: new CacheableMemory({ ttl: 60000 }),
            }),
            new KeyvRedis('redis://localhost:6379'),
          ],
        };
      },
    }),

    // rate limiting
    ScheduleModule.forRoot(),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          name: 'short',
          ttl: 600,
          limit: 10,
        },
      ],
    }),

    // mq
    BullModule.forRoot({
      connection: {
        host: 'localhost',
        port: 6379,
      },
    }),
    BullModule.registerQueue({
      name: 'email',
    }),

    PrismaModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    PostsModule,
    CommentsModule,
    MediaModule,
    StreamModule,
    SseModule,
    GatewayModule,
    TasksModule,
    EmailModule,
    LoggerModule,
    TestModule,
  ],
  controllers: [AppController, StreamMediaController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAccessGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionsFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: RequestTimingInterceptor,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionsGuard,
    },
    UserPresenceGateway,
  ],
  exports: [BullModule],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}
