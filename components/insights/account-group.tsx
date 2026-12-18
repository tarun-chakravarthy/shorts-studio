import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { AccountSummary } from "@/lib/insights";
import { formatAsOf } from "./as-of";

/** The channels or accounts grouped on this tab: connected ones with their numbers, pending ones as placeholders. */
export function AccountGroup({ title, accounts }: { title: string; accounts: AccountSummary[] }) {
  const connected = accounts.filter((a) => a.status === "connected").length;
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h2 className="eyebrow text-muted-foreground">
        {title} · {connected} of {accounts.length} connected
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {accounts.map((a) => (
          <Card key={a.id} data-testid="account" className={a.status === "pending" ? "border-dashed border-border bg-transparent" : undefined}>
            <CardContent className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold">{a.name}</div>
                {a.url ? (
                  <a href={a.url} target="_blank" rel="noreferrer" className="text-sm text-muted-foreground hover:underline">{a.handle}</a>
                ) : (
                  <div className="text-sm text-muted-foreground">{a.handle}</div>
                )}
                {a.headline && <div className="mt-2 text-sm">{a.headline} · {a.detail}</div>}
                {a.provenance && <div className="mt-1 text-xs text-muted-foreground">As of {formatAsOf(a.provenance.asOf)} · via {a.provenance.via}</div>}
                {a.status === "pending" && <div className="mt-2 text-sm text-muted-foreground">Coming soon. Its numbers will be added to the totals here.</div>}
              </div>
              <Badge variant={a.status === "connected" ? "default" : "outline"}>{a.status === "connected" ? "Connected" : "Not connected"}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
