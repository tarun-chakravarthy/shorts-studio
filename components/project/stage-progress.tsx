import { STAGES, stageIndex, type StageId, type Status } from "@/lib/storyboard";
import { cn } from "@/lib/utils";

/** Seven small marks: filled = done, ringed = where it is now. */
export function StageProgress({ stage, status, className }: { stage: StageId; status: Status; className?: string }) {
  const at = stageIndex(stage);
  const finished = status === "ready" || status === "posted";
  return (
    <div className={cn("flex items-center gap-1", className)} role="img" aria-label={`Stage ${at + 1} of ${STAGES.length}: ${STAGES[at].label}`}>
      {STAGES.map((s, i) => (
        <span
          key={s.id}
          className={cn("h-1.5 w-5 rounded-full", finished || i < at ? "bg-primary" : i === at ? (status === "review" ? "bg-destructive" : "bg-info") : "bg-secondary")}
        />
      ))}
    </div>
  );
}
