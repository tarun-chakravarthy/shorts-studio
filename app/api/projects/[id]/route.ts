import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { actOnProject, deleteProject, getProject, projectAction, projectPatch, ReadOnlyError, StageError, updateProject } from "@/lib/repo/projects";
import type { Project } from "@/lib/db/schema";

type Ctx = { params: Promise<{ id: string }> };

function done(project: Project | null) {
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
  ["/", "/projects", `/projects/${project.id}`].forEach((p) => revalidatePath(p));
  return NextResponse.json({ project });
}

function fail(e: unknown) {
  if (e instanceof ReadOnlyError) return NextResponse.json({ error: e.message }, { status: 503 });
  if (e instanceof StageError) return NextResponse.json({ error: e.message }, { status: 409 });
  throw e;
}

/** GET /api/projects/:id */
export async function GET(_req: Request, { params }: Ctx) {
  const project = await getProject((await params).id);
  return project ? NextResponse.json({ project }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

/** PATCH /api/projects/:id { storyboard: { story: {...} } }: fill or edit stages (how Claude saves its work). */
export async function PATCH(req: Request, { params }: Ctx) {
  const parsed = projectPatch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid change", issues: parsed.error.issues }, { status: 400 });
  try {
    return done(await updateProject((await params).id, parsed.data));
  } catch (e) {
    return fail(e);
  }
}

/** POST /api/projects/:id { action: "approve" | "pick-angle" | "reopen" | "mark-posted" } */
export async function POST(req: Request, { params }: Ctx) {
  const parsed = projectAction.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid action", issues: parsed.error.issues }, { status: 400 });
  try {
    return done(await actOnProject((await params).id, parsed.data));
  } catch (e) {
    return fail(e);
  }
}

/** DELETE /api/projects/:id: removes the project and its storyboard for good (needs a database). */
export async function DELETE(_req: Request, { params }: Ctx) {
  const id = (await params).id;
  try {
    if (!(await deleteProject(id))) return NextResponse.json({ error: "Not found" }, { status: 404 });
    ["/", "/projects"].forEach((p) => revalidatePath(p));
    return NextResponse.json({ deleted: id });
  } catch (e) {
    return fail(e);
  }
}
