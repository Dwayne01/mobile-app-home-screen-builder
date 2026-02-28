import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { publishRevision } from "@/lib/home-screen-db";

export async function POST(request: NextRequest) {
  return requireAuth(request, async () => {
    let body: { revisionId?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON" },
        { status: 400 }
      );
    }
    const revisionId =
      typeof body === "object" && body !== null && "revisionId" in body
        ? (body as { revisionId: unknown }).revisionId
        : undefined;
    if (!revisionId || typeof revisionId !== "string") {
      return NextResponse.json(
        { error: "revisionId is required" },
        { status: 400 }
      );
    }
    const result = await publishRevision(revisionId);
    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }
    return NextResponse.json({ ok: true });
  });
}
