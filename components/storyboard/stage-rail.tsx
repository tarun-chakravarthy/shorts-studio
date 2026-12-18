import { Check } from "lucide-react";
import { STAGES, stageIndex, type StageId, type Status } from "@/lib/storyboard";
import { StageProgress } from "@/components/project/stage-progress";
import { cn } from "@/lib/utils";

/** Where you are in the seven stages. A sticky list on desktop, one compact line on a phone. */
export function StageRail({ stage, status }: { stage: StageId; status: Status }) {
  const at = stageIndex(stage);
  const finished = status === "ready" || status === "posted";
  return (
    <>
    <p className="flex items-center gap-3 text-sm lg:hidden">
      <StageProgress stage={stage} status={status} />
      <span>{finished ? "All 7 stages done" : <>Stage {at + 1} of {STAGES.length}: <b className="font-semibold">{STAGES[at].label}</b></>}</span>
    </p>
    <nav aria-label="Stages" className="hidden lg:sticky lg:top-6 lg:block">
      <ol className="flex flex-col gap-1">
        {STAGES.map((s, i) => {
          const done = finished || i < at;
          const now = !finished && i === at;
          return (
            <li key={s.id}>
              <a
                href={`#stage-${s.id}`}
                aria-current={now ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm whitespace-nowrap",
                  now ? "bg-secondary font-semibold text-foreground" : done ? "text-foreground hover:bg-secondary/60" : "text-muted-foreground hover:bg-secondary/60"
                )}
              >
                <span
                  className={cn(
                    "grid size-6 place-items-center rounded-full text-xs tabular-nums",
                    done ? "bg-primary text-primary-foreground" : now ? (status === "review" ? "bg-destructive text-destructive-foreground" : "bg-info text-background") : "border"
                  )}
                >
                  {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
                </span>
                {s.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
    </>
  );
}
