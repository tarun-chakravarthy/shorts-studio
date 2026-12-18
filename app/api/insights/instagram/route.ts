import { NextResponse } from "next/server";
import { getInstagramInsights } from "@/lib/insights";

export const revalidate = 3600;

/** GET /api/insights/instagram: all connected accounts, grouped. */
export async function GET() {
  return NextResponse.json(await getInstagramInsights());
}
