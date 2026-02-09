import { Injectable } from '@nestjs/common';
import { SseService } from '../sse/sse.service';

@Injectable()
export class UsersSseService {
  constructor(readonly sse: SseService) {}

  /**
   * Send notification on a new user registration
   * @param id - User id
   * @param roles - User roles
   */
  notifySetRoles(id: number, roles: number[]) {
    this.sse.broadcast('roles', {
      event: 'ROLES_SET',
      userId: id,
      roles: roles,
    });
  }
}
