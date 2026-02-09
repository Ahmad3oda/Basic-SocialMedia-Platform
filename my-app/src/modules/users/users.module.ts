import { Module } from '@nestjs/common';
import { UsersService } from 'src/modules/users/users.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { SseService } from '../sse/sse.service';
import { UsersSseService } from './users-sse.service';
import { UsersController } from './users.controller';

@Module({
  controllers: [UsersController],
  providers: [UsersService, PrismaService, SseService, UsersSseService],
  exports: [UsersService, PrismaService],
})
export class UsersModule {}
