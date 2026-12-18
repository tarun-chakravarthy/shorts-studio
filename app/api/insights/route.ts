import { NextResponse } from "next/server";
import { getInsights } from "@/lib/insights";

export const revalidate = 3600;

/** GET /api/insights: the full analysis behind the Insights page. */
export async function GET() {
  return NextResponse.json(await getInsights());
}
