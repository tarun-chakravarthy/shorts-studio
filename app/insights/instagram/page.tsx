import type { Metadata } from "next";
import { AccountGroup } from "@/components/insights/account-group";
import { AsOf } from "@/components/insights/as-of";
import { Findings } from "@/components/insights/findings";
import { KpiGrid } from "@/components/insights/kpi-grid";
import { ReelsChart } from "@/components/insights/reels-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getInstagramInsights } from "@/lib/insights";
import { fmt } from "@/lib/utils";

export const metadata: Metadata = { title: "Instagram" };
export const revalidate = 3600;

export default async function InstagramInsightsPage() {
  const i = await getInstagramInsights();
  const hasSkip = i.reels.some((r) => r.skip != null);
  return (
    <div className="flex flex-col gap-6">
      <AsOf provenance={i.provenance} />
      <AccountGroup title="Accounts" accounts={i.accounts} />
      <KpiGrid kpis={i.kpis} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Views by Reel</CardTitle>
            <CardDescription>Your top {Math.min(8, i.reels.length)} Reels</CardDescription>
          </CardHeader>
          <CardContent><ReelsChart data={i.reels} /></CardContent>
        </Card>
        <Findings items={i.findings} />
      </div>

      <Card>
        <CardHeader><CardTitle>Reels</CardTitle><CardDescription>Most viewed first</CardDescription></CardHeader>
        <CardContent className="pt-2">
          <Table data-testid="reels-table" aria-label="Reels">
            <TableHeader>
              <TableRow>
                <TableHead>Reel</TableHead>
                <TableHead>Posted</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead className="text-right">Shares</TableHead>
                <TableHead className="text-right">Avg watch</TableHead>
                {hasSkip && <TableHead className="text-right">Skip rate</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {i.reels.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="min-w-56">{r.title}<div className="text-xs text-muted-foreground">{r.accountName}</div></TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{r.postedAt}</TableCell>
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
