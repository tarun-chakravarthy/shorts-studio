import { index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { STAGE_IDS, STATUSES, type Storyboard } from "@/lib/storyboard";

export const projectStage = pgEnum("project_stage", STAGE_IDS);
export const projectStatus = pgEnum("project_status", STATUSES);
export const platform = pgEnum("platform", ["youtube", "instagram"]);

/**
 * One Short. Projects lists them; the storyboard (one JSON document) is where the work happens.
 * Keeping the storyboard in one column means a stage can grow without a migration.
 */
export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    series: text("series"),
    stage: projectStage("stage").notNull().default("idea"),
    status: projectStatus("status").notNull().default("draft"),
    /** Higher shows first. */
    priority: integer("priority").notNull().default(0),
    why: text("why"),
    postOn: text("post_on"),
    storyboard: jsonb("storyboard").$type<Storyboard>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("projects_stage_idx").on(t.stage), index("projects_status_idx").on(t.status)]
);

/** A copy of the insights each day, so trends can be charted over time. */
export const metricSnapshots = pgTable(
  "metric_snapshots",
  {
    id: serial("id").primaryKey(),
    platform: platform("platform").notNull(),
    takenAt: timestamp("taken_at", { withTimezone: true }).notNull().defaultNow(),
    data: jsonb("data").notNull(),
  },
  (t) => [index("snapshots_platform_taken_idx").on(t.platform, t.takenAt)]
);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
