import type { Metadata } from "next";
import plan from "@/content/plan.json";
import { AccountGroup } from "@/components/insights/account-group";
import { AsOf } from "@/components/insights/as-of";
import { Findings } from "@/components/insights/findings";
import { KpiGrid } from "@/components/insights/kpi-grid";
import { MixChart } from "@/components/insights/mix-chart";
import { ShortsTable } from "@/components/insights/shorts-table";
import { TrafficChart } from "@/components/insights/traffic-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getYouTubeInsights } from "@/lib/insights";
import { fmt } from "@/lib/utils";

export const metadata: Metadata = { title: "YouTube" };
export const revalidate = 3600;

export default async function YouTubeInsightsPage() {
  const i = await getYouTubeInsights();
  return (
    <div className="flex flex-col gap-6">
      <AsOf provenance={i.provenance} />
      <AccountGroup title="Channels" accounts={i.accounts} />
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
            <CardDescription>Last 90 days · Shorts {fmt(i.formats.shorts)} vs long-form {fmt(i.formats.longform)}</CardDescription>
          </CardHeader>
          <CardContent><TrafficChart data={i.traffic} /></CardContent>
        </Card>
      </div>

      <Findings items={i.findings} />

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
          <CardTitle>Shorts, latest run</CardTitle>
          <CardDescription>All connected channels · click a column to sort</CardDescription>
        </CardHeader>
        <CardContent className="pt-2"><ShortsTable rows={i.recentShorts} /></CardContent>
      </Card>
    </div>
  );
}
