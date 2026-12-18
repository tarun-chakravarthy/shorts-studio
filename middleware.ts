import { NextResponse, type NextRequest } from "next/server";

// Set APP_PASSWORD in Vercel to keep the dashboard private (browser asks for any user name + this password).
export function middleware(req: NextRequest) {
  const pass = process.env.APP_PASSWORD;
  if (!pass) return NextResponse.next();
  const auth = req.headers.get("authorization") || "";
  const [, b64] = auth.split(" ");
  const given = b64 ? atob(b64).split(":").slice(1).join(":") : "";
  if (given === pass) return NextResponse.next();
  return new NextResponse("Password required", { status: 401, headers: { "WWW-Authenticate": 'Basic realm="Shorts studio"' } });
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
