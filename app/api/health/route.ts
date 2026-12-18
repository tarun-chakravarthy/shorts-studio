import { NextResponse } from "next/server";
import { isReadOnly } from "@/lib/repo/projects";

export const dynamic = "force-dynamic";

/** GET /api/health: what is connected, without revealing any secret. */
export function GET() {
  return NextResponse.json({
    ok: true,
    database: !isReadOnly(),
    youtube: Boolean(process.env.GOOGLE_REFRESH_TOKEN),
    instagram: Boolean(process.env.IG_ACCESS_TOKEN),
  });
}
