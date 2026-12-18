import Link from "next/link";
import { CircleDashed } from "lucide-react";
import { formatAsOf } from "@/components/insights/as-of";
import { KpiGrid } from "@/components/insights/kpi-grid";
import { MixBars } from "@/components/insights/mix-bars";
import { SectionHeading } from "@/components/section-heading";
import { ApproveButton } from "@/components/today/approve-button";
import { WeekTracker } from "@/components/today/week-tracker";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getInsights } from "@/lib/insights";
import { isReadOnly, listProjects } from "@/lib/repo/projects";

export const revalidate = 3600;

function greeting() {
  const h = +new Date().toLocaleString("en-AU", { timeZone: "Australia/Sydney", hour: "numeric", hour12: false });
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function TodayPage() {
  const [{ youtube, instagram }, projects] = await Promise.all([getInsights(), listProjects()]);
  const readOnly = isReadOnly();
  const needsYou = projects.filter((p) => ["script", "story", "review"].includes(p.step));
  const working = projects.filter((p) => p.step === "build");
  const done = projects.filter((p) => p.step === "done");
  const ideas = projects.filter((p) => p.step === "idea");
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
                <CardHeader>
                  <div className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
                    <span className="capitalize">{p.step} · {p.series}</span>
                    {p.postOn && <span>Post {p.postOn}</span>}
                  </div>
                  <CardTitle className="font-display text-2xl tracking-tight">{p.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  {p.script && (
                    <p lang="te" className="rounded-md bg-background px-4 py-3 font-display text-lg leading-relaxed">
                      {p.script.split("\n")[0]}
                      <span className="block text-sm text-muted-foreground">+ {p.script.split("\n").length - 1} more lines{p.sources.length ? ` · ${p.sources.length} sources` : ""}</span>
                    </p>
                  )}
                  {p.why && <p className="text-muted-foreground">Why this one: {p.why}</p>}
                </CardContent>
                <CardFooter>
                  <ApproveButton id={p.id} step={p.step} readOnly={readOnly} />
                  <Link href={`/projects/${p.id}`} className={buttonVariants({ variant: "outline" })}>Read full script</Link>
                </CardFooter>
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

        <div className="flex flex-col gap-3">
          <SectionHeading tone="working">Claude is on it</SectionHeading>
          <Card>
            <CardContent className="flex flex-col divide-y py-1">
              {working.length ? (
                working.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 py-3">
                    <CircleDashed className="size-5 text-info" aria-hidden />
                    <div className="flex-1"><b className="font-semibold">Building “{p.title}”</b><div className="text-sm text-muted-foreground">Claude Code is cutting the video</div></div>
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-3 py-3 text-muted-foreground">
                  <CircleDashed className="size-5 text-info" aria-hidden />
                  Nothing building yet. Approve a script and story to start the next video.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {done.length > 0 && (
          <div className="flex flex-col gap-3">
            <SectionHeading tone="done">Done</SectionHeading>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
              {done.map((p) => (
                <Card key={p.id}><CardContent><b className="font-semibold">{p.title}</b><p className="mt-1 text-sm text-muted-foreground">{p.why}</p></CardContent></Card>
              ))}
            </div>
          </div>
        )}

        {ideas.length > 0 && (
          <div className="flex flex-col gap-3">
            <SectionHeading tone="quiet">Can wait</SectionHeading>
            {ideas.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed px-4 py-3 text-muted-foreground">
                <span><b className="font-semibold text-foreground">{p.title}</b> · {p.why}</span>
                <ApproveButton id={p.id} step={p.step} readOnly={readOnly} />
              </div>
            ))}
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
