import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getCurrentHomeScreenData } from "@/lib/home-screen-db";

export async function GET(request: NextRequest) {
  return requireAuth(request, async () => {
    const data = await getCurrentHomeScreenData();
    return NextResponse.json(data);
  });
}
