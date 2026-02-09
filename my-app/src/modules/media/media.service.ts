/* eslint-disable @typescript-eslint/no-unused-vars */
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePostMediaDto } from './dto/create-post-media.dto';
import { CreateProfileMediaDto } from './dto/create-profile-media.dto';

@Injectable()
export class MediaService {
  constructor(private readonly prismaService: PrismaService) {}
  async uploadPostMedia(data: CreatePostMediaDto) {
    try {
      const media = await this.prismaService.postMedia.create({
        data,
      });
      return media;
    } catch (e) {
      throw new BadRequestException('Post is not found');
    }
  }

  async uploadProfileMedia(data: CreateProfileMediaDto) {
    try {
      const media = await this.prismaService.profileMedia.create({
        data,
      });
      return media;
    } catch (e) {
      throw new BadRequestException('Profile is not found');
    }
  }

  findAllPostMedia() {
    return this.prismaService.postMedia.findMany();
  }
  findAllProfileMedia() {
    return this.prismaService.profileMedia.findMany();
  }

  async findOnePostMedia(id: number) {
    const media = await this.prismaService.postMedia.findUnique({
      where: { id },
    });

    if (!media) throw new BadRequestException('Media not found');
    return media;
  }

  async findOneProfileMedia(id: number) {
    const media = await this.prismaService.profileMedia.findUnique({
      where: { id },
    });

    if (!media) throw new BadRequestException('Media not found');
    return media;
  }

  async removePostMedia(id: number) {
    try {
      const media = await this.prismaService.postMedia.delete({
        where: { id },
      });
      return media;
    } catch (e) {
      throw new BadRequestException('Media not found');
    }
  }

  async removeProfileMedia(id: number) {
    try {
      const media = await this.prismaService.profileMedia.delete({
        where: { id },
      });
      return media;
    } catch (e) {
      throw new BadRequestException('Media not found');
    }
  }
}
