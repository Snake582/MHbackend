import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!requiredRoles) return true;

    interface User {
      role: string;
      // add other properties if needed
    }

    const request = context.switchToHttp().getRequest();
    const user = (request.user as User);
    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Accès refusé');
    }
    return true;
  }
}
