import { UseGuards } from '@nestjs/common';
import {
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtAccessGuard } from 'src/guards/jwt/jwt-access.guard';
import { UsersService } from 'src/modules/users/users.service';

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: '*',
    allowed_headers: '*',
  },
  transports: ['websocket'],
})
@UseGuards(JwtAccessGuard)
export class UserPresenceGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private onlineUsers = new Map<string, any>();
  constructor(private readonly userService: UsersService) {}
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('event')
  onEvent(@MessageBody() body: any) {
    console.log(body);
    this.server.emit('onEvent', {
      msg: 'msg',
      content: body,
    });
  }

  async handleConnection(client: Socket) {
    const userId = Number(client.handshake.headers.userid);
    let roles = client.handshake.headers.roles;
    roles = JSON.parse(roles as string);
    console.log(client.request);

    const user = await this.userService.findOne(userId);
    if (!user) {
      client.disconnect();
      return;
    }
    this.onlineUsers.set(client.id, user);
    console.log(user);
    console.log(userId, roles);

    if (roles?.includes('ADMIN')) {
      client.join('admins'); // join the admins room/channel
      this.server.emit('admins', {
        users: [...this.onlineUsers.values()],
      });
    } else if (roles?.includes('USER')) {
      this.onlineUsers.set(client.id, user);
      this.server.emit('admins', {
        users: [...this.onlineUsers.values()],
      });
    } else {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    // const user = this.onlineUsers.get(client.id);
    this.onlineUsers.delete(client.id);
    this.server.emit('admins', {
      users: [...this.onlineUsers.values()],
    });
  }
}
