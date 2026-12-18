"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

const config = { views: { label: "Views", color: "var(--chart-2)" } } satisfies ChartConfig;

export function TrafficChart({ data }: { data: { label: string; views: number }[] }) {
  return (
    <ChartContainer config={config} className="h-56 w-full aspect-auto" role="img" aria-label={data.map((d) => `${d.label} ${d.views} views`).join(", ")}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" tickLine={false} axisLine={false} tickFormatter={(v) => v.toLocaleString("en-AU")} />
        <YAxis type="category" dataKey="label" width={110} tickLine={false} axisLine={false} />
        <ChartTooltip cursor content={<ChartTooltipContent />} />
        <Bar dataKey="views" fill="var(--color-views)" isAnimationActive={false} radius={6} barSize={18} />
      </BarChart>
    </ChartContainer>
  );
}
