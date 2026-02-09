import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { createReadStream, existsSync } from 'fs';
import { join } from 'path';
import { Public } from 'src/decorators/is-public.decorator';

@Controller('stream')
export class StreamMediaController {
  @Get('/posts/:url')
  @Public()
  streamPostMedia(@Param('url') url: string, @Res() res: Response) {
    const filePath = join(process.cwd(), 'uploads/posts', url);
    console.log(filePath);

    if (!existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }

    const file = createReadStream(filePath);
    file.pipe(res);
  }

  @Get('/profiles/:url')
  @Public()
  streamProfileMedia(@Param('url') url: string, @Res() res: Response) {
    const filePath = join(process.cwd(), 'uploads/profiles', url);
    console.log(filePath);

    if (!existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }

    const file = createReadStream(filePath);
    file.pipe(res);
  }
}
