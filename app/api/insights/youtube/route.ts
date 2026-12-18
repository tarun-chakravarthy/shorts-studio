import { NextResponse } from "next/server";
import { getYouTubeInsights } from "@/lib/insights";

export const revalidate = 3600;

/** GET /api/insights/youtube: all connected channels, grouped. */
export async function GET() {
  return NextResponse.json(await getYouTubeInsights());
}
