/**
 * For the in-memory test database (DATABASE_URL=pglite://memory): create the tables and load the
 * starting projects. Neon is migrated at deploy time instead (scripts/db-setup.ts).
 */
import { migrate } from "drizzle-orm/pglite/migrator";
import { db } from "./lib/db/client";
import { projects } from "./lib/db/schema";
import { seedProjects } from "./lib/repo/seed";

async function setup() {
  if (!process.env.DATABASE_URL?.startsWith("pglite:") || !db) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await migrate(db as any, { migrationsFolder: "./drizzle" });
  await db.insert(projects).values(seedProjects).onConflictDoNothing();
  console.log("Test database ready (in memory).");
}

await setup();
