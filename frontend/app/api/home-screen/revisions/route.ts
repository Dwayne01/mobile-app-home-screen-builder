import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getRevisionsList } from "@/lib/home-screen-db";

export async function GET(request: NextRequest) {
  return requireAuth(request, async () => {
    const list = await getRevisionsList();
    return NextResponse.json(list);
  });
}
