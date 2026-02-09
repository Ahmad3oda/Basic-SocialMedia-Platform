import { Module } from '@nestjs/common';
import { StreamMediaController } from './stream-media.controller';
import { StreamService } from './stream.service';

@Module({
  controllers: [StreamMediaController],
  providers: [StreamService],
})
export class StreamModule {}
