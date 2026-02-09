import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { PrismaService } from 'src/prisma/prisma.service';
import { MediaService } from './media.service';
import { PostMediaController } from './post-media.controller';
import { ProfileMediaController } from './profile-media.controller';

@Module({
  controllers: [PostMediaController, ProfileMediaController],
  providers: [MediaService, PrismaService],
  imports: [
    MulterModule.register({
      dest: 'uploads',
    }),
  ],
})
export class MediaModule {}
