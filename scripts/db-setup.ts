// Runs before every Vercel build (npm run vercel-build).
// 1. Applies new migrations from drizzle/.  2. Loads the starting projects only if the table is empty,
// so projects you delete never come back on the next deploy. Without DATABASE_URL it does nothing.
import { neon } from "@neondatabase/serverless";
import { count } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { projects } from "../lib/db/schema";
import { seedProjects } from "../lib/repo/seed";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("db-setup: no DATABASE_URL, skipping (the app runs read-only on seed data).");
    return;
  }

  const db = drizzle(neon(url));
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("db-setup: migrations applied.");

  const [{ n }] = await db.select({ n: count() }).from(projects);
  if (n === 0) {
    await db.insert(projects).values(seedProjects).onConflictDoNothing();
    console.log(`db-setup: empty database, loaded ${seedProjects.length} starting projects.`);
  } else {
    console.log(`db-setup: ${n} projects already there, nothing loaded.`);
  }
}

main().catch((e) => {
  console.error("db-setup failed:", e);
  process.exit(1);
});
