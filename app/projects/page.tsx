import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { NewIdeaForm } from "@/components/project/new-idea-form";
import { StageProgress } from "@/components/project/stage-progress";
import { STATUS_LABEL, STATUS_VARIANT } from "@/components/project/status";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Project } from "@/lib/db/schema";
import { isReadOnly, listProjects } from "@/lib/repo/projects";
import { stageLabel } from "@/lib/storyboard";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

/** Waiting on you first, then Claude's turn, then ready to build. */
const ORDER = { review: 0, draft: 1, ready: 2, posted: 3 } as const;

function Row({ p }: { p: Project }) {
  return (
    <li>
      <Link href={`/projects/${p.id}`} className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-secondary/60">
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium">{p.title}</div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <StageProgress stage={p.stage} status={p.status} />
            <span>{p.status === "ready" || p.status === "posted" ? "Final draft done" : stageLabel(p.stage)}</span>
            {p.postOn && <span>· Post {p.postOn}</span>}
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[p.status]}>{STATUS_LABEL[p.status]}</Badge>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  );
}

export default async function ProjectsPage() {
  const all = await listProjects();
  const readOnly = isReadOnly();
  const active = all.filter((p) => p.status !== "posted").sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.priority - a.priority);
  const posted = all.filter((p) => p.status === "posted");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Projects</h1>
        {readOnly && <Badge variant="outline">Read-only: no database connected</Badge>}
      </div>

      <Card><CardContent><NewIdeaForm readOnly={readOnly} /></CardContent></Card>

      <section aria-labelledby="h-active" className="flex flex-col gap-2">
        <h2 id="h-active" className="eyebrow text-muted-foreground">In progress · {active.length}</h2>
        <ul className="flex flex-col divide-y rounded-xl bg-card px-2" data-testid="projects-active">
          {active.map((p) => <Row key={p.id} p={p} />)}
        </ul>
      </section>

      {posted.length > 0 && (
        <section aria-labelledby="h-posted" className="flex flex-col gap-2">
          <h2 id="h-posted" className="eyebrow text-muted-foreground">Posted · {posted.length}</h2>
          <ul className="flex flex-col divide-y rounded-xl bg-card px-2" data-testid="projects-posted">
            {posted.map((p) => <Row key={p.id} p={p} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
