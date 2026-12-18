import { Progress } from "@/components/ui/progress";
import type { TypeMix } from "@/lib/insights";

const LABEL: Record<TypeMix["type"], string> = { News: "News explainers", Devotion: "Temple stories", Places: "Places" };

/** Light, server-rendered bars for the Today side panel. */
export function MixBars({ mix }: { mix: TypeMix[] }) {
  const max = Math.max(1, ...mix.map((m) => m.engagedPct));
  return (
    <div className="flex flex-col gap-3">
      {mix.map((m) => (
        <div key={m.type}>
          <div className="flex justify-between text-sm">
            <span>{LABEL[m.type]}</span>
            <b className="tabular-nums">{m.engagedPct}%</b>
          </div>
          <Progress className="mt-1.5" value={(m.engagedPct / max) * 100} indicatorClassName={m.engagedPct < 20 ? "bg-chart-4" : undefined} aria-label={`${LABEL[m.type]}: ${m.engagedPct}% engaged`} />
        </div>
      ))}
    </div>
  );
}
