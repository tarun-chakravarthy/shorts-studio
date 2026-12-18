import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { createIdea, listProjects, newIdeaInput, ReadOnlyError } from "@/lib/repo/projects";

/** GET /api/projects: every project, highest priority first. */
export async function GET() {
  return NextResponse.json({ projects: await listProjects() });
}

/** POST /api/projects { title, idea? }: start a new idea (needs a database). */
export async function POST(req: Request) {
  const parsed = newIdeaInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Give the idea a title of at least 3 characters.", issues: parsed.error.issues }, { status: 400 });
  try {
    const project = await createIdea(parsed.data);
    ["/", "/projects"].forEach((p) => revalidatePath(p));
    return NextResponse.json({ project }, { status: 201 });
  } catch (e) {
    if (e instanceof ReadOnlyError) return NextResponse.json({ error: e.message }, { status: 503 });
    throw e;
  }
}
