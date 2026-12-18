import Link from "next/link";
import { formatAsOf } from "@/components/insights/as-of";
import { KpiGrid } from "@/components/insights/kpi-grid";
import { MixBars } from "@/components/insights/mix-bars";
import { AskClaude } from "@/components/project/ask-claude";
import { StageProgress } from "@/components/project/stage-progress";
import { SectionHeading } from "@/components/section-heading";
import { WeekTracker } from "@/components/today/week-tracker";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Project } from "@/lib/db/schema";
import { getInsights } from "@/lib/insights";
import { listProjects } from "@/lib/repo/projects";
import { stageLabel, stageSummary } from "@/lib/storyboard";

export const revalidate = 3600;

function greeting() {
  const h = +new Date().toLocaleString("en-AU", { timeZone: "Australia/Sydney", hour: "numeric", hour12: false });
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const REVIEW_VERB = { idea: "Review idea", angles: "Pick an angle", research: "Review research", story: "Review script", scenes: "Review scenes", audio: "Review audio", final: "Review final draft" } as const;

function ProjectLine({ p, action }: { p: Project; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <Link href={`/projects/${p.id}`} className="font-semibold hover:underline">{p.title}</Link>
        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><StageProgress stage={p.stage} status={p.status} />{stageLabel(p.stage)}</div>
      </div>
      {action}
    </div>
  );
}

export default async function TodayPage() {
  const [{ youtube, instagram }, projects] = await Promise.all([getInsights(), listProjects()]);
  const needsYou = projects.filter((p) => p.status === "review" && p.stage !== "idea");
  const claudesTurn = projects.filter((p) => p.status === "draft");
  const ready = projects.filter((p) => p.status === "ready");
  const posted = projects.filter((p) => p.status === "posted");
  const canWait = projects.filter((p) => p.status === "review" && p.stage === "idea");
  const ytLive = youtube.provenance.every((p) => p.source === "live");
  const igLive = instagram.provenance.every((p) => p.source === "live");
  const offline = (ytLive ? 0 : 1) + (igLive ? 0 : 1);
  const asOf = [...youtube.provenance, ...instagram.provenance].map((p) => p.asOf).sort()[0];
  const summary = [youtube.kpis[0], youtube.kpis[1], instagram.kpis[1], youtube.kpis[3]];
  const asks = needsYou.length + (offline ? 1 : 0);
  const date = new Date().toLocaleDateString("en-AU", { timeZone: "Australia/Sydney", weekday: "long", day: "numeric", month: "short" });

  return (
    <div className="flex flex-wrap items-start gap-8">
      <section aria-label="Today" className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
        <div>
          <p className="text-sm text-muted-foreground">{date}</p>
          <h1 className="mt-1 mb-2.5 font-display text-4xl font-semibold leading-none tracking-tight sm:text-5xl">{greeting()}, Mr.T</h1>
          <p className="max-w-2xl text-lg">
            {instagram.findings[0] ?? youtube.findings[0] ?? "Here's where things stand."}{" "}
            {asks > 0 ? <b className="text-destructive">{asks} {asks === 1 ? "thing needs" : "things need"} you.</b> : <b className="text-primary">Nothing needs you.</b>}
          </p>
        </div>

        {asks > 0 && (
          <div className="flex flex-col gap-3">
            <SectionHeading tone="urgent">Needs you</SectionHeading>
            {needsYou.map((p) => (
              <Card key={p.id} data-testid="needs-you" className="border-destructive">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-2"><StageProgress stage={p.stage} status={p.status} />{stageLabel(p.stage)} · waiting for your yes</span>
                    {p.postOn && <span>Post {p.postOn}</span>}
                  </div>
                  <CardTitle className="font-display text-2xl tracking-tight">{p.title}</CardTitle>
                  {stageSummary(p.stage, p.storyboard) && <p className="text-muted-foreground">{stageSummary(p.stage, p.storyboard)}</p>}
                  <div>
                    <Link href={`/projects/${p.id}#stage-${p.stage}`} className={buttonVariants()}>{REVIEW_VERB[p.stage]}</Link>
                  </div>
                </CardContent>
              </Card>
            ))}
            {offline > 0 && (
              <Card>
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>Connect {!ytLive && !igLive ? "YouTube and Instagram" : !ytLive ? "YouTube" : "Instagram"} for live stats</CardTitle>
                    <CardDescription>Showing the vidIQ snapshot from {asOf ? formatAsOf(asOf) : "earlier"}. Add the keys in Vercel and the numbers refresh hourly.</CardDescription>
                  </div>
                  <Badge variant="outline">Setup in README</Badge>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {claudesTurn.length > 0 && (
          <div className="flex flex-col gap-3">
            <SectionHeading tone="working">Claude&apos;s turn</SectionHeading>
            <Card><CardContent className="flex flex-col divide-y py-1">
              {claudesTurn.map((p) => <ProjectLine key={p.id} p={p} action={<AskClaude projectId={p.id} label={`Ask Claude for ${stageLabel(p.stage).toLowerCase()}`} />} />)}
            </CardContent></Card>
          </div>
        )}

        {ready.length > 0 && (
          <div className="flex flex-col gap-3">
            <SectionHeading tone="done">Ready to build</SectionHeading>
            <Card><CardContent className="flex flex-col divide-y py-1">
              {ready.map((p) => <ProjectLine key={p.id} p={p} action={<Link href={`/projects/${p.id}#stage-final`} className={buttonVariants({ variant: "outline" })}>Open production pack</Link>} />)}
            </CardContent></Card>
          </div>
        )}

        {canWait.length > 0 && (
          <div className="flex flex-col gap-3">
            <SectionHeading tone="quiet">Can wait</SectionHeading>
            {canWait.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed px-4 py-3 text-muted-foreground hover:bg-secondary/40">
                <span><b className="font-semibold text-foreground">{p.title}</b>{p.why ? ` · ${p.why}` : ""}</span>
                <span className="text-sm">Idea →</span>
              </Link>
            ))}
          </div>
        )}

        {posted.length > 0 && (
          <div className="flex flex-col gap-3">
            <SectionHeading tone="done">Posted</SectionHeading>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
              {posted.map((p) => (
                <Card key={p.id}><CardContent><b className="font-semibold">{p.title}</b><p className="mt-1 text-sm text-muted-foreground">{p.why}</p></CardContent></Card>
              ))}
            </div>
          </div>
        )}
      </section>

      <aside aria-label="Your channel" className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
        <Card>
          <CardHeader><h2 className="eyebrow text-muted-foreground">Your channels</h2></CardHeader>
          <CardContent>
            <KpiGrid kpis={summary} compact />
            {asOf && <p className="mt-4 text-xs text-muted-foreground">As of {formatAsOf(asOf)}</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><h2 className="eyebrow text-muted-foreground">What holds viewers</h2></CardHeader>
          <CardContent>
            <MixBars mix={youtube.mix} />
            <p className="mt-3 text-xs text-muted-foreground">Engaged views as a share of views, YouTube Shorts since {youtube.mixFrom}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><h2 className="eyebrow text-muted-foreground">This week</h2></CardHeader>
          <CardContent><WeekTracker postedDates={youtube.recentShorts.map((v) => v.publishedAt)} /></CardContent>
        </Card>
        <Link href="/insights" className={buttonVariants({ variant: "ghost" })}>All insights →</Link>
      </aside>
    </div>
  );
}
