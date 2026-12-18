import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { ActionButton } from "@/components/project/action-button";
import { AskClaude } from "@/components/project/ask-claude";
import { DeleteProject } from "@/components/project/delete-project";
import { STATUS_LABEL, STATUS_VARIANT } from "@/components/project/status";
import { STAGE_BODY } from "@/components/storyboard/stage-bodies";
import { StageRail } from "@/components/storyboard/stage-rail";
import { Badge } from "@/components/ui/badge";
import { getProject, isReadOnly } from "@/lib/repo/projects";
import { STAGES, stageIndex, stageReady, stageSummary, type StageId } from "@/lib/storyboard";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

const APPROVE: Record<StageId, string> = {
  idea: "Approve idea",
  angles: "Go with this angle",
  research: "Approve research",
  story: "Approve script",
  scenes: "Approve scenes",
  audio: "Approve audio",
  final: "Approve final draft",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProject((await params).id);
  if (!p) notFound(); // runs before streaming starts, so the response is a real 404
  return { title: p.title };
}

export default async function StoryboardPage({ params }: Props) {
  const p = await getProject((await params).id);
  if (!p) notFound();
  const readOnly = isReadOnly();
  const sb = p.storyboard;
  const at = stageIndex(p.stage);
  const finished = p.status === "ready" || p.status === "posted";

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <Link href="/projects" className="text-sm text-muted-foreground hover:text-foreground">← Projects</Link>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={STATUS_VARIANT[p.status]}>{STATUS_LABEL[p.status]}</Badge>
          {p.series && <Badge variant="outline">{p.series}</Badge>}
          {p.postOn && <span className="text-sm text-muted-foreground">Post {p.postOn}</span>}
        </div>
        <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{p.title}</h1>
        {p.why && <p className="max-w-3xl text-muted-foreground">{p.why}</p>}
      </header>

      {p.status === "ready" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary p-4">
          <span><b className="font-semibold">Ready to build.</b> The production pack is at the bottom.</span>
          <ActionButton projectId={p.id} body={{ action: "mark-posted" }} variant="outline" readOnly={readOnly}>Mark as posted</ActionButton>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
        <aside className="lg:w-52 lg:shrink-0"><StageRail stage={p.stage} status={p.status} /></aside>

        <div className="flex min-w-0 flex-1 flex-col gap-3" data-testid="storyboard">
          {STAGES.map((s, i) => {
            const Body = STAGE_BODY[s.id];
            const hasContent = Boolean(sb[s.id]);
            const done = finished || i < at;
            const current = !finished && i === at;
            const summary = stageSummary(s.id, sb);

            if (done) {
              return (
                <details key={s.id} id={`stage-${s.id}`} className="group scroll-mt-6 rounded-xl bg-card" data-stage={s.id} data-state="done">
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
                    <span className="w-24 shrink-0 text-sm font-semibold">{s.label}</span>
                    <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{summary ?? "Skipped"}</span>
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <div className="flex flex-col gap-4 px-4 pb-4">
                    {hasContent ? <Body project={p} sb={sb} current={false} readOnly={readOnly} /> : <p className="text-sm text-muted-foreground">Nothing saved for this stage.</p>}
                    {p.status !== "posted" && (
                      <div><ActionButton projectId={p.id} body={{ action: "reopen", stage: s.id }} variant="ghost" size="sm" readOnly={readOnly}>Reopen {s.label.toLowerCase()}</ActionButton></div>
                    )}
                  </div>
                </details>
              );
            }

            if (current) {
              const ready = stageReady(s.id, sb);
              return (
                <section key={s.id} id={`stage-${s.id}`} aria-labelledby={`h-${s.id}`} data-stage={s.id} data-state="current" className={cn("scroll-mt-6 rounded-xl border-2 bg-card p-5", p.status === "review" ? "border-destructive" : "border-info")}>
                  <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 id={`h-${s.id}`} className="text-xl font-semibold tracking-tight">{i + 1}. {s.label}</h2>
                    <span className="text-sm text-muted-foreground">{s.job}</span>
                  </div>
                  {hasContent ? (
                    <Body project={p} sb={sb} current readOnly={readOnly} />
                  ) : (
                    <p className="text-muted-foreground">Nothing here yet. Ask Claude to fill this stage: it gets everything you've decided so far.</p>
                  )}
                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
                    {hasContent && (
                      <ActionButton projectId={p.id} body={{ action: "approve" }} disabled={!ready} readOnly={readOnly}>
                        {s.id === "angles" && !ready ? "Pick an angle first" : APPROVE[s.id]}
                      </ActionButton>
                    )}
                    <AskClaude projectId={p.id} label={hasContent ? "Ask Claude for changes" : `Ask Claude for ${s.label.toLowerCase()}`} variant={hasContent ? "outline" : "default"} />
                  </div>
                </section>
              );
            }

            return (
              <div key={s.id} id={`stage-${s.id}`} data-stage={s.id} data-state="upcoming" className="flex scroll-mt-6 items-center gap-3 rounded-xl border border-dashed p-4 text-muted-foreground">
                <span className="w-24 shrink-0 text-sm font-medium">{s.label}</span>
                <span className="text-sm">{s.job}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t pt-6">
        <DeleteProject id={p.id} title={p.title} readOnly={readOnly} />
      </div>
    </div>
  );
}
