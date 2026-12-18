import "server-only";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

/**
 * DATABASE_URL picks the database:
 * - postgres://…  Neon in production (HTTP driver, no connection pool to manage)
 * - pglite://memory  an in-memory Postgres for tests and local work (migrated at startup in instrumentation.ts)
 * - unset  no database: the app runs read-only on seed data
 */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

function connect(): Db | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (url.startsWith("pglite:")) {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const { PGlite } = require("@electric-sql/pglite") as typeof import("@electric-sql/pglite");
    const { drizzle } = require("drizzle-orm/pglite") as typeof import("drizzle-orm/pglite");
    const g = globalThis as unknown as { __pglite?: InstanceType<typeof PGlite> };
    g.__pglite ??= new PGlite(); // one instance per server process
    return drizzle(g.__pglite, { schema }) as unknown as Db;
  }
  const { neon } = require("@neondatabase/serverless") as typeof import("@neondatabase/serverless");
  const { drizzle } = require("drizzle-orm/neon-http") as typeof import("drizzle-orm/neon-http");
  return drizzle(neon(url), { schema }) as unknown as Db;
}

export const db = connect();
