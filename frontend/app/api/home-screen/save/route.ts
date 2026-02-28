import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { saveRevision } from "@/lib/home-screen-db";
import { homeConfigSchema } from "@/lib/config-schema";

export async function POST(request: NextRequest) {
  return requireAuth(request, async () => {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON" },
        { status: 400 }
      );
    }
    const parsed = homeConfigSchema.safeParse(
      typeof body === "object" && body !== null && "data" in body
        ? (body as { data: unknown }).data
        : body
    );
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const result = await saveRevision(parsed.data);
    return NextResponse.json(result);
  });
}
