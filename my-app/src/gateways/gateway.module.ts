import { Module } from '@nestjs/common';
import { UsersModule } from 'src/modules/users/users.module';
import { UsersService } from 'src/modules/users/users.service';
import { UserPresenceGateway } from './user-presence.gateway';

@Module({
  imports: [UsersModule],
  providers: [UsersService, UserPresenceGateway],
})
export class GatewayModule {}
