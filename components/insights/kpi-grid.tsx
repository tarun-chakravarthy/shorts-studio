import { Card, CardContent } from "@/components/ui/card";
import type { Kpi } from "@/lib/insights";
import { cn } from "@/lib/utils";

export function KpiGrid({ kpis, compact = false }: { kpis: Kpi[]; compact?: boolean }) {
  return (
    <div className={cn("grid gap-3", compact ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4")}>
      {kpis.map((k) => (
        <Card key={k.id} data-testid={`kpi-${k.id}`} className={compact ? "bg-transparent" : undefined}>
          <CardContent className={compact ? "p-0" : undefined}>
            <div className={cn("font-display font-bold leading-none tabular-nums", compact ? "text-3xl" : "text-4xl", (k.id === "ig-shares" || k.id === "yt-best") && "text-primary")}>{k.value}</div>
            <div className="mt-1.5 text-xs text-muted-foreground">{k.label}</div>
            {!compact && <div className="mt-1 truncate text-sm">{k.sub}</div>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
