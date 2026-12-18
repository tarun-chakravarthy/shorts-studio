import { index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const projectStep = pgEnum("project_step", ["idea", "script", "story", "build", "review", "done"]);
export const platform = pgEnum("platform", ["youtube", "instagram"]);

/** One Short, from idea to posted. */
export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    titleEn: text("title_en"),
    series: text("series"),
    step: projectStep("step").notNull().default("idea"),
    /** Higher shows first in "Next up". */
    priority: integer("priority").notNull().default(0),
    why: text("why"),
    script: text("script"),
    approach: text("approach"),
    thumbnail: text("thumbnail"),
    pinnedComment: text("pinned_comment"),
    endCard: text("end_card"),
    postOn: text("post_on"),
    sources: jsonb("sources").$type<string[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("projects_step_idx").on(t.step)]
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
export type ProjectStep = (typeof projectStep.enumValues)[number];
