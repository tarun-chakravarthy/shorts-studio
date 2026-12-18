import "server-only";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { projects, type Project } from "@/lib/db/schema";
import { nextStage, STAGE_IDS, stageReady, STATUSES, storyboardPatch } from "@/lib/storyboard";
import { seedProjects } from "./seed";

export class ReadOnlyError extends Error {
  constructor() {
    super("No database connected. Set DATABASE_URL to save changes.");
  }
}
export class StageError extends Error {}

/** New idea: just a title and a line. Everything else is filled stage by stage. */
export const newIdeaInput = z.object({
  title: z.string().trim().min(3).max(200),
  idea: z.string().trim().max(1000).optional(),
});

export const projectPatch = z
  .object({
    title: z.string().trim().min(3).max(200),
    series: z.string().max(100).nullable(),
    postOn: z.string().max(100).nullable(),
    priority: z.number().int().min(0).max(1000),
    status: z.enum(STATUSES),
    storyboard: storyboardPatch,
  })
  .partial();

/** Actions the storyboard page sends. */
export const projectAction = z.discriminatedUnion("action", [
  z.object({ action: z.literal("pick-angle"), angleId: z.string().min(1).max(40) }),
  z.object({ action: z.literal("approve") }),
  z.object({ action: z.literal("reopen"), stage: z.enum(STAGE_IDS) }),
  z.object({ action: z.literal("mark-posted") }),
]);

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "idea";

export async function listProjects(): Promise<Project[]> {
  if (!db) return [...seedProjects].sort((a, b) => b.priority - a.priority);
  return db.select().from(projects).orderBy(desc(projects.priority), desc(projects.updatedAt));
}

export async function getProject(id: string): Promise<Project | null> {
  if (!db) return seedProjects.find((p) => p.id === id) ?? null;
  const [row] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return row ?? null;
}

export async function createIdea(input: z.infer<typeof newIdeaInput>): Promise<Project> {
  if (!db) throw new ReadOnlyError();
  const id = `${slug(input.title)}-${Date.now().toString(36).slice(-4)}`;
  const [row] = await db
    .insert(projects)
    .values({ id, title: input.title, stage: "idea", status: input.idea ? "review" : "draft", priority: 50, storyboard: input.idea ? { idea: { text: input.idea } } : {} })
    .returning();
  return row;
}

async function save(id: string, values: Partial<Project>): Promise<Project | null> {
  if (!db) throw new ReadOnlyError();
  const [row] = await db.update(projects).set({ ...values, updatedAt: new Date() }).where(eq(projects.id, id)).returning();
  return row ?? null;
}

/** Edit fields or replace whole stages of the storyboard (Claude uses this to fill a stage). */
export async function updateProject(id: string, patch: z.infer<typeof projectPatch>): Promise<Project | null> {
  const current = await getProject(id);
  if (!current) return null;
  const { storyboard, ...rest } = patch;
  const filled = storyboard && storyboard[current.stage];
  return save(id, {
    ...rest,
    ...(storyboard ? { storyboard: { ...current.storyboard, ...storyboard } } : {}),
    // Filling the current stage puts it in front of you for review.
    ...(filled && current.status === "draft" ? { status: "review" as const } : {}),
  });
}

export async function actOnProject(id: string, a: z.infer<typeof projectAction>): Promise<Project | null> {
  const p = await getProject(id);
  if (!p) return null;
  const sb = p.storyboard;

  if (a.action === "pick-angle") {
    if (!sb.angles?.options.some((o) => o.id === a.angleId)) throw new StageError("That angle isn't one of the options.");
    return save(id, { storyboard: { ...sb, angles: { ...sb.angles, picked: a.angleId } } });
  }
  if (a.action === "mark-posted") {
    if (p.status !== "ready") throw new StageError("Approve the final draft first.");
    return save(id, { status: "posted" });
  }
  if (a.action === "reopen") {
    return save(id, { stage: a.stage, status: "review" });
  }
  // approve: move to the next stage, or mark ready to build at the end.
  if (!stageReady(p.stage, sb)) throw new StageError("This stage isn't finished yet.");
  const next = nextStage(p.stage);
  if (!next) return save(id, { status: "ready" });
  return save(id, { stage: next, status: sb[next] ? "review" : "draft" });
}

/** Deletes a project and its storyboard for good. Returns false if it didn't exist. */
export async function deleteProject(id: string): Promise<boolean> {
  if (!db) {
    if (!seedProjects.some((p) => p.id === id)) return false;
    throw new ReadOnlyError();
  }
  const rows = await db.delete(projects).where(eq(projects.id, id)).returning({ id: projects.id });
  return rows.length > 0;
}

export const isReadOnly = () => !db;
