// npm run db:seed: loads the starting projects into the database (skips ones that exist).
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { projects } from "../lib/db/schema";
import { seedProjects } from "../lib/repo/seed";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL first.");
const db = drizzle(neon(url));
await db.insert(projects).values(seedProjects).onConflictDoNothing();
console.log(`Seeded ${seedProjects.length} projects.`);
