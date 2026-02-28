import { NextRequest, NextResponse } from "next/server";
import * as jwt from "jsonwebtoken";

const AUTH_HEADER = "authorization";
const BEARER_PREFIX = "Bearer ";

const JWT_SECRET = process.env.JWT_SECRET ?? "dev-jwt-secret-change-in-production";

export interface JwtPayload {
  sub: string;
  email: string;
}

export function getTokenFromRequest(request: NextRequest): string | null {
  const header = request.headers.get(AUTH_HEADER);
  if (!header?.startsWith(BEARER_PREFIX)) return null;
  return header.slice(BEARER_PREFIX.length).trim() || null;
}

export async function requireAuth(
  request: NextRequest,
  handler: () => Promise<NextResponse> | NextResponse
): Promise<NextResponse> {
  const token = getTokenFromRequest(request);
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    jwt.verify(token, JWT_SECRET);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return handler();
}
