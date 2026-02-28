import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import type { JwtPayload } from "./auth.service";
import { ROLES_KEY } from "./roles.decorator";

/** Higher index = more privileges. ADMIN inherits all lower roles. */
const ROLE_HIERARCHY: string[] = ["VIEWER", "EDITOR", "ADMIN"];

function roleLevel(role: string): number {
  const idx = ROLE_HIERARCHY.indexOf(role);
  return idx === -1 ? -1 : idx;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      ROLES_KEY,
      context.getHandler()
    );

    if (!requiredRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const user = (request as any).user as JwtPayload | undefined;
    const userRole = user?.role ?? "VIEWER";

    console.log(userRole);

    const userLevel = roleLevel(userRole);
    const hasRole = requiredRoles.some((r) => userLevel >= roleLevel(r));
    if (!hasRole) {
      throw new ForbiddenException("Insufficient permissions");
    }

    return true;
  }
}
