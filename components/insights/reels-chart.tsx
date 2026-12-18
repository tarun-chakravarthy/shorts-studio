"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

const config = {
  views: { label: "Views", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function ReelsChart({ data }: { data: { title: string; views: number; shares: number }[] }) {
  const rows = data.slice(0, 8).map((r) => ({ ...r, short: r.title.length > 20 ? r.title.slice(0, 19).trimEnd() + "…" : r.title }));
  return (
    <ChartContainer config={config} className="h-72 w-full aspect-auto" role="img" aria-label={rows.map((r) => `${r.title}: ${r.views} views, ${r.shares} shares`).join("; ")}>
      <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v) => v.toLocaleString("en-AU")} />
        <YAxis type="category" dataKey="short" width={170} tickLine={false} axisLine={false} />
        <ChartTooltip cursor content={<ChartTooltipContent />} />
        <Bar dataKey="views" fill="var(--color-views)" isAnimationActive={false} radius={5} barSize={16} />
      </BarChart>
    </ChartContainer>
  );
}
