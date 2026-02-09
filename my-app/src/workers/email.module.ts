import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { EmailWorker } from './email.worker';

@Module({
  imports: [BullModule.registerQueue({ name: 'email' })],
  providers: [EmailWorker],
})
export class EmailModule {}
