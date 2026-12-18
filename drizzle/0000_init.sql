CREATE TYPE "public"."platform" AS ENUM('youtube', 'instagram');--> statement-breakpoint
CREATE TYPE "public"."project_stage" AS ENUM('idea', 'angles', 'research', 'story', 'scenes', 'audio', 'final');--> statement-breakpoint
CREATE TYPE "public"."project_status" AS ENUM('draft', 'review', 'ready', 'posted');--> statement-breakpoint
CREATE TABLE "metric_snapshots" (
	"id" serial PRIMARY KEY NOT NULL,
	"platform" "platform" NOT NULL,
	"taken_at" timestamp with time zone DEFAULT now() NOT NULL,
	"data" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"series" text,
	"stage" "project_stage" DEFAULT 'idea' NOT NULL,
	"status" "project_status" DEFAULT 'draft' NOT NULL,
	"priority" integer DEFAULT 0 NOT NULL,
	"why" text,
	"post_on" text,
	"storyboard" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "snapshots_platform_taken_idx" ON "metric_snapshots" USING btree ("platform","taken_at");--> statement-breakpoint
CREATE INDEX "projects_stage_idx" ON "projects" USING btree ("stage");--> statement-breakpoint
CREATE INDEX "projects_status_idx" ON "projects" USING btree ("status");