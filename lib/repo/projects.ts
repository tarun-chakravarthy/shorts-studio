import "server-only";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db/client";
import { projects, projectStep, type Project } from "@/lib/db/schema";
import { seedProjects } from "./seed";

export class ReadOnlyError extends Error {
  constructor() {
    super("No database connected. Set DATABASE_URL to save changes.");
  }
}

export const projectInput = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,60}$/),
  title: z.string().min(3).max(200),
  titleEn: z.string().max(200).nullish(),
  series: z.string().max(100).nullish(),
  step: z.enum(projectStep.enumValues).default("idea"),
  priority: z.number().int().min(0).max(1000).default(0),
  why: z.string().max(500).nullish(),
  script: z.string().max(5000).nullish(),
  approach: z.string().max(2000).nullish(),
  postOn: z.string().max(100).nullish(),
});
export const projectPatch = projectInput.omit({ id: true }).partial();

const sortProjects = (list: Project[]) => [...list].sort((a, b) => b.priority - a.priority);

export async function listProjects(): Promise<Project[]> {
  if (!db) return sortProjects(seedProjects);
  return db.select().from(projects).orderBy(desc(projects.priority));
}

export async function getProject(id: string): Promise<Project | null> {
  if (!db) return seedProjects.find((p) => p.id === id) ?? null;
  const [row] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  return row ?? null;
}

export async function createProject(input: z.infer<typeof projectInput>): Promise<Project> {
  if (!db) throw new ReadOnlyError();
  const [row] = await db.insert(projects).values(input).returning();
  return row;
}

export async function updateProject(id: string, patch: z.infer<typeof projectPatch>): Promise<Project | null> {
  if (!db) throw new ReadOnlyError();
  const [row] = await db.update(projects).set({ ...patch, updatedAt: new Date() }).where(eq(projects.id, id)).returning();
  return row ?? null;
}

export const isReadOnly = () => !db;
