import { NextResponse } from "next/server";
import { getProject } from "@/lib/repo/projects";
import { askClaudePrompt } from "@/lib/storyboard";

/** GET /api/projects/:id/prompt: the "Ask Claude" prompt for the project's current stage, as plain text. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = await getProject((await params).id);
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return new NextResponse(askClaudePrompt(p, new URL(req.url).origin), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
