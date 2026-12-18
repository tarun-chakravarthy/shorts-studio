import { NextResponse } from "next/server";
import { getInsights } from "@/lib/insights";

export const revalidate = 3600;

/** GET /api/insights: both platforms, { youtube, instagram }. */
export async function GET() {
  return NextResponse.json(await getInsights());
}
