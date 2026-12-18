import type { Metadata } from "next";
import { KpiGrid } from "@/components/insights/kpi-grid";
import { MixChart } from "@/components/insights/mix-chart";
import { ShortsTable } from "@/components/insights/shorts-table";
import { TrafficChart } from "@/components/insights/traffic-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import plan from "@/content/plan.json";
import { getInsights } from "@/lib/insights";
import { fmt } from "@/lib/utils";

export const metadata: Metadata = { title: "Insights" };
export const revalidate = 3600;

export default async function InsightsPage() {
  const i = await getInsights();
  const maxReel = Math.max(1, ...i.reels.map((r) => r.views));
  const hasSkip = i.reels.some((r) => r.skip != null);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-bold [font-stretch:82%] sm:text-5xl">Insights</h1>
        <div className="flex gap-2">
          {([["youtube", "YouTube"], ["instagram", "Instagram"]] as const).map(([k, name]) => (
            <Badge key={k} variant={i.sources[k] === "live" ? "default" : "outline"}>
              {name}: {i.sources[k] === "live" ? "live" : `snapshot ${i.sources.snapshotDate}`}
            </Badge>
          ))}
        </div>
      </div>

      <KpiGrid kpis={i.kpis} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>What holds viewers</CardTitle>
            <CardDescription>Engaged views as a share of views · Shorts since {i.mixFrom}</CardDescription>
          </CardHeader>
          <CardContent><MixChart mix={i.mix} /></CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Where views come from</CardTitle>
            <CardDescription>YouTube, last 90 days · Shorts {fmt(i.formats.shorts)} vs long-form {fmt(i.formats.longform)}</CardDescription>
          </CardHeader>
          <CardContent><TrafficChart data={i.traffic} /></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>What the numbers say</CardTitle></CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-2 pl-5" data-testid="findings">
            {i.findings.map((f) => <li key={f}>{f}</li>)}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your niche</CardTitle>
          <CardDescription>{plan.niche.name}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {plan.niche.pillars.map((p) => (
            <div key={p.name} className="flex flex-col items-start gap-1.5 rounded-lg bg-secondary/60 p-4">
              <b className="font-semibold">{p.name}</b>
              <Badge>{p.share}</Badge>
              <span className="text-sm text-muted-foreground">{p.why}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>YouTube Shorts, latest run</CardTitle>
          <CardDescription>Click a column to sort</CardDescription>
        </CardHeader>
        <CardContent className="pt-2"><ShortsTable rows={i.recentShorts} /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Instagram Reels</CardTitle></CardHeader>
        <CardContent className="pt-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reel</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="text-right">Shares</TableHead>
                <TableHead className="text-right">Avg watch</TableHead>
                {hasSkip && <TableHead className="text-right">Skip rate</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {i.reels.slice(0, 10).map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="min-w-56">
                    {r.title}
                    <Progress value={(r.views / maxReel) * 100} className="mt-1.5 h-1 max-w-64" aria-hidden />
                  </TableCell>
                  <TableCell className="text-right">{fmt(r.views)}</TableCell>
                  <TableCell className="text-right">{fmt(r.shares)}</TableCell>
                  <TableCell className="text-right">{r.watchSec == null ? "–" : `${r.watchSec} s`}</TableCell>
                  {hasSkip && <TableCell className="text-right">{r.skip == null ? "–" : `${r.skip}%`}</TableCell>}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
