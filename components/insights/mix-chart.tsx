"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { TypeMix } from "@/lib/insights";

const config = {
  engagedPct: { label: "Engaged", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function MixChart({ mix }: { mix: TypeMix[] }) {
  return (
    <ChartContainer config={config} className="h-56 w-full aspect-auto" role="img" aria-label={mix.map((m) => `${m.type} ${m.engagedPct}% engaged`).join(", ")}>
      <BarChart data={mix} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="type" width={72} tickLine={false} axisLine={false} />
        <ChartTooltip cursor content={<ChartTooltipContent unit="%" />} />
        <Bar dataKey="engagedPct" fill="var(--color-engagedPct)" isAnimationActive={false} radius={6} barSize={22} />
      </BarChart>
    </ChartContainer>
  );
}
