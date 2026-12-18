import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getProject, projectPatch, ReadOnlyError, updateProject } from "@/lib/repo/projects";

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/projects/:id */
export async function GET(_req: Request, { params }: Ctx) {
  const project = await getProject((await params).id);
  return project ? NextResponse.json({ project }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

/** PATCH /api/projects/:id, e.g. { "step": "story" } to approve a script (needs a database). */
export async function PATCH(req: Request, { params }: Ctx) {
  const parsed = projectPatch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid change", issues: parsed.error.issues }, { status: 400 });
  try {
    const project = await updateProject((await params).id, parsed.data);
    if (project) ["/", "/projects", `/projects/${project.id}`].forEach((p) => revalidatePath(p));
    return project ? NextResponse.json({ project }) : NextResponse.json({ error: "Not found" }, { status: 404 });
  } catch (e) {
    if (e instanceof ReadOnlyError) return NextResponse.json({ error: e.message }, { status: 503 });
    throw e;
  }
}
