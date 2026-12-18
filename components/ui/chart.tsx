"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";

// shadcn/ui chart pattern: a config maps each series to a label and a theme token.
export type ChartConfig = Record<string, { label?: React.ReactNode; color?: string }>;

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);
const useChart = () => {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error("useChart must be used inside <ChartContainer />");
  return ctx;
};

function ChartContainer({ id, config, className, children, ...props }: React.ComponentProps<"div"> & { config: ChartConfig; children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"] }) {
  const uid = React.useId();
  const chartId = `chart-${id || uid.replace(/:/g, "")}`;
  const vars = Object.entries(config)
    .filter(([, c]) => c.color)
    .map(([k, c]) => `--color-${k}: ${c.color};`)
    .join(" ");
  return (
    <ChartContext.Provider value={{ config }}>
      <div data-slot="chart" data-chart={chartId} className={cn("flex aspect-video justify-center text-xs [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border/60 [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-secondary/50", className)} {...props}>
        <style dangerouslySetInnerHTML={{ __html: `[data-chart=${chartId}] { ${vars} }` }} />
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

const ChartTooltip = RechartsPrimitive.Tooltip;

function ChartTooltipContent({ active, payload, label, unit = "" }: { active?: boolean; payload?: any[]; label?: React.ReactNode; unit?: string }) {
  const { config } = useChart();
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-xs shadow-xl">
      <div className="mb-1 font-medium">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="size-2 rounded-sm" style={{ background: p.color || p.payload?.fill }} />
          <span className="text-muted-foreground">{config[p.dataKey]?.label ?? p.name}</span>
          <span className="ml-auto font-medium tabular-nums">{Number(p.value).toLocaleString("en-AU")}{unit}</span>
        </div>
      ))}
    </div>
  );
}

export { ChartContainer, ChartTooltip, ChartTooltipContent };
