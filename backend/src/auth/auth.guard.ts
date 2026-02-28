import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const header = request.headers["authorization"];

    if (!header || Array.isArray(header)) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    const BEARER_PREFIX = "Bearer ";
    if (!header.startsWith(BEARER_PREFIX)) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    const token = header.slice(BEARER_PREFIX.length).trim();
    if (!token) {
      throw new UnauthorizedException({ error: "Unauthorized" });
    }

    const payload = this.authService.verifyToken(token);
    (request as any).user = payload;

    return true;
  }
}

