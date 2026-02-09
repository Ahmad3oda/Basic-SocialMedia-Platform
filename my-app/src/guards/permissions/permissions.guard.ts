import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { PERMISSIONS_KEY } from 'src/decorators/permission.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // console.log('heeeeeeeeeereeeeeeee');
    const wantedPermissions = this.reflector.getAllAndOverride(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!wantedPermissions) return true;

    const req = context.switchToHttp().getRequest();
    const { user } = req;
    // console.log('heeeeeeeeeereeeeeeee');
    // console.log(user.permissions);
    return wantedPermissions.some((per: any) => user.permissions.includes(per));
  }
}
