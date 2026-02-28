import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { restoreRevision } from "@/lib/home-screen-db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ revisionId: string }> }
) {
  return requireAuth(request, async () => {
    const { revisionId } = await params;
    if (!revisionId) {
      return NextResponse.json(
        { error: "revisionId is required" },
        { status: 400 }
      );
    }
    const result = await restoreRevision(revisionId);
    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: 400 }
      );
    }
    return NextResponse.json({
      revisionId: result.revisionId,
      config: result.config,
    });
  });
}
