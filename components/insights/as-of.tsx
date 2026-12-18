import { Badge } from "@/components/ui/badge";
import type { Provenance } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export function formatAsOf(iso: string) {
  return new Date(iso).toLocaleString("en-AU", {
    timeZone: "Australia/Sydney",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

/** "As of 18 Dec 2026, 1:49 pm AEDT · via vidIQ". Uses the oldest pull when several accounts are shown. */
export function AsOf({ provenance, className }: { provenance: Provenance[]; className?: string }) {
  if (!provenance.length) return null;
  const oldest = [...provenance].sort((a, b) => a.asOf.localeCompare(b.asOf))[0];
  const via = [...new Set(provenance.map((p) => p.via))].join(" + ");
  const live = provenance.every((p) => p.source === "live");
  const error = provenance.find((p) => p.error)?.error;
  return (
    <p data-testid="as-of" className={cn("flex flex-wrap items-center gap-2 text-sm text-muted-foreground", className)}>
      <time dateTime={oldest.asOf}>As of {formatAsOf(oldest.asOf)}</time>
      <span aria-hidden>·</span>
      <span>via {via}</span>
      <Badge variant={live ? "default" : "outline"}>{live ? "Live, hourly" : "Snapshot"}</Badge>
      {error && <span className="text-destructive" title={error}>Live data failed, showing the last snapshot</span>}
    </p>
  );
}
