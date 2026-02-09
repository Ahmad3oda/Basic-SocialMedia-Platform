import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CustomLogger } from 'src/logs/custom.logger';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class TasksService {
  constructor(private readonly prismaService: PrismaService) {}
  private readonly logger = new CustomLogger();

  //   @Cron('30 * * * * *')
  //   @Cron(CronExpression.EVERY_WEEK)
  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleCron() {
    const _2minsAgo = new Date(Date.now() - 1000 * 60 * 2);
    const [count, posts] = await this.prismaService.$transaction([
      this.prismaService.post.count({
        where: {
          isArchived: false,
          updatedAt: {
            lt: _2minsAgo,
          },
        },
      }),

      this.prismaService.post.updateMany({
        where: {
          isArchived: false,
          updatedAt: {
            lt: _2minsAgo,
          },
        },
        data: {
          isArchived: true,
        },
      }),
    ]);
    // console.log(posts);
    this.logger.log(count + ` posts archived!`);
  }
}
