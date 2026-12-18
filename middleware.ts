import { NextResponse, type NextRequest } from "next/server";

/**
 * Who can get in:
 * - Pages: the browser asks for APP_PASSWORD (any user name). No password set = open.
 * - API: the same password, or `Authorization: Bearer <API_KEY>` (for Claude and scripts).
 * - /api/health is always open, so uptime checks work.
 * - Safety net: with a database connected but no password or key, writes are refused.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/api/health") return NextResponse.next();

  const password = process.env.APP_PASSWORD || "";
  const apiKey = process.env.API_KEY || "";
  const isApi = pathname.startsWith("/api/");
  const isWrite = !["GET", "HEAD", "OPTIONS"].includes(req.method);
  const [scheme, value = ""] = (req.headers.get("authorization") || "").split(" ");

  const bearerOk = isApi && apiKey !== "" && scheme === "Bearer" && safeEqual(value, apiKey);
  const basicOk = password !== "" && scheme === "Basic" && safeEqual(decodePassword(value), password);
  if (bearerOk || basicOk) return NextResponse.next();

  if (!password && !apiKey) {
    if (isApi && isWrite && process.env.DATABASE_URL) {
      return NextResponse.json({ error: "Set APP_PASSWORD or API_KEY before saving changes." }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (isApi) return NextResponse.json({ error: "Unauthorised" }, { status: 401, headers: password ? { "WWW-Authenticate": 'Basic realm="Shorts studio"' } : {} });
  if (!password) return NextResponse.next(); // only an API key set: pages stay open
  return new NextResponse("Password required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Shorts studio"' } });
}

function decodePassword(b64: string) {
  try {
    const raw = atob(b64);
    return raw.slice(raw.indexOf(":") + 1);
  } catch {
    return "";
  }
}

/** Compares without leaking where the strings differ. */
function safeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"] };
