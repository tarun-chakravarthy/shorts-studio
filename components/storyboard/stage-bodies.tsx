import { Check, Clapperboard, Film, Image as ImageIcon, Mic, Music, Type, Volume2 } from "lucide-react";
import { ActionButton } from "@/components/project/action-button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Project } from "@/lib/db/schema";
import type { Storyboard } from "@/lib/storyboard";
import { cn, fmt } from "@/lib/utils";

type Props = { project: Project; sb: Storyboard; current: boolean; readOnly: boolean };

export function IdeaBody({ sb }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-lg">{sb.idea?.text}</p>
      {sb.idea?.notes && <p className="text-muted-foreground">{sb.idea.notes}</p>}
    </div>
  );
}

export function AnglesBody({ project, sb, current, readOnly }: Props) {
  const opts = sb.angles?.options ?? [];
  return (
    <ul className="grid gap-3 md:grid-cols-3" data-testid="angles">
      {opts.map((o) => {
        const picked = sb.angles?.picked === o.id;
        return (
          <li key={o.id} className={cn("flex flex-col gap-2 rounded-lg border p-4", picked && "border-primary ring-1 ring-primary")}>
            <div className="flex items-start justify-between gap-2">
              <b className="font-semibold">{o.title}</b>
              {picked && <Badge><Check className="mr-1 size-3" aria-hidden />Picked</Badge>}
            </div>
            <p>{o.hook}</p>
            <p className="text-sm text-muted-foreground">{o.why}</p>
            {current && !picked && (
              <div className="mt-auto pt-1">
                <ActionButton projectId={project.id} body={{ action: "pick-angle", angleId: o.id }} variant="outline" size="sm" readOnly={readOnly}>
                  Pick this angle
                </ActionButton>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const VERDICT_COPY = { improve: "Improve on it", "new angle": "Take a new angle", "follow format": "Follow its format" } as const;

export function ResearchBody({ sb }: Props) {
  const r = sb.research;
  if (!r) return null;
  return (
    <div className="flex flex-col gap-4">
      {r.verdict && (
        <div className="rounded-lg bg-secondary/60 p-4">
          <div className="eyebrow text-muted-foreground">Verdict</div>
          <div className="mt-1 text-lg font-semibold">{VERDICT_COPY[r.verdict]}</div>
          {r.reasoning && <p className="mt-1 text-muted-foreground">{r.reasoning}</p>}
        </div>
      )}
      <ul className="flex flex-col divide-y rounded-lg border">
        {r.similar.map((s) => (
          <li key={s.title} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 p-3">
            <div className="min-w-0">
              {s.url ? <a href={s.url} target="_blank" rel="noreferrer" className="font-medium hover:underline">{s.title}</a> : <span className="font-medium">{s.title}</span>}
              <div className="text-sm text-muted-foreground">{s.takeaway}</div>
            </div>
            <div className="text-sm whitespace-nowrap text-muted-foreground">{[s.channel, s.views != null ? `${fmt(s.views)} views` : null].filter(Boolean).join(" · ")}</div>
          </li>
        ))}
      </ul>
      {r.sources?.length ? (
        <p className="text-sm text-muted-foreground">
          Sources:{" "}
          {r.sources.map((u, i) => (
            <span key={u}>{i > 0 && " · "}<a href={u} target="_blank" rel="noreferrer" className="hover:underline">{new URL(u).hostname.replace(/^www\./, "")}</a></span>
          ))}
        </p>
      ) : null}
    </div>
  );
}

export function StoryBody({ sb }: Props) {
  const s = sb.story;
  if (!s) return null;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
        <p>{s.concept}</p>
        <div className="text-sm text-muted-foreground">
          <div>{s.format}</div>
          <div>About {s.lengthSec} seconds · {s.beats.length} beats</div>
        </div>
      </div>
      {s.feasibility && <p className="flex items-start gap-2 rounded-lg bg-secondary/60 p-3 text-sm"><Clapperboard className="mt-0.5 size-4 shrink-0 text-info" aria-hidden />{s.feasibility}</p>}
      <ol lang="te" data-testid="beats" className="flex flex-col gap-2">
        {s.beats.map((b, i) => (
          <li key={b.id} className="grid grid-cols-[2rem_1fr] gap-x-2 sm:grid-cols-[2rem_7.5rem_1fr]">
            <span className="pt-0.5 text-xs tabular-nums text-muted-foreground">{i + 1}</span>
            <span className="hidden pt-0.5 text-xs text-muted-foreground sm:block" lang="en">{b.purpose}</span>
            <span className="leading-relaxed">{b.line}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const SOURCE_ICON = { "your footage": Film, "still image": ImageIcon, "text card": Type, "screen capture": ImageIcon, "ai clip": Film } as const;
const BUILD_LABEL = { yes: "Claude Code builds it", "with your footage": "Needs your footage", "needs paid ai": "Needs paid AI video" } as const;

export function ScenesBody({ sb }: Props) {
  const beats = sb.story?.beats ?? [];
  const shots = new Map(sb.scenes?.shots.map((s) => [s.beatId, s]));
  return (
    <Table data-testid="scenes" aria-label="Scenes per beat">
      <TableHeader><TableRow><TableHead className="w-8">#</TableHead><TableHead>Beat</TableHead><TableHead>Shot</TableHead><TableHead>Source</TableHead></TableRow></TableHeader>
      <TableBody>
        {beats.map((b, i) => {
          const s = shots.get(b.id);
          const Icon = s ? SOURCE_ICON[s.source] : null;
          return (
            <TableRow key={b.id}>
              <TableCell className="text-muted-foreground">{i + 1}</TableCell>
              <TableCell className="text-muted-foreground">{b.purpose}</TableCell>
              <TableCell className="min-w-56">{s?.shot ?? <span className="text-muted-foreground">No shot yet</span>}</TableCell>
              <TableCell>
                {s && Icon && (
                  <div className="flex flex-col gap-1">
                    <span className="flex items-center gap-1.5 text-sm"><Icon className="size-4 text-muted-foreground" aria-hidden />{s.source}</span>
                    <Badge variant={s.buildable === "yes" ? "info" : s.buildable === "needs paid ai" ? "destructive" : "outline"} className="self-start">{BUILD_LABEL[s.buildable]}</Badge>
                  </div>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export function AudioBody({ sb }: Props) {
  const a = sb.audio;
  if (!a) return null;
  const beats = sb.story?.beats ?? [];
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2 rounded-lg bg-secondary/60 p-3"><Mic className="mt-0.5 size-4 text-info" aria-hidden /><div><div className="text-xs text-muted-foreground">Voice</div>{a.voice}</div></div>
        <div className="flex items-start gap-2 rounded-lg bg-secondary/60 p-3"><Music className="mt-0.5 size-4 text-info" aria-hidden /><div><div className="text-xs text-muted-foreground">Music</div>{a.music}</div></div>
      </div>
      <ul className="flex flex-col gap-1.5" data-testid="cues">
        {a.cues.map((c, i) => {
          const n = beats.findIndex((b) => b.id === c.beatId);
          return (
            <li key={i} className="flex items-center gap-2 text-sm">
              <Volume2 className="size-4 text-muted-foreground" aria-hidden />
              <span className="text-muted-foreground">Beat {n + 1}{n >= 0 ? ` · ${beats[n].purpose}` : ""}:</span>
              <span>{c.cue}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The production pack: one row per beat with line, shot and sound, then the posting kit. */
export function FinalBody({ project, sb }: Props) {
  const beats = sb.story?.beats ?? [];
  const shots = new Map(sb.scenes?.shots.map((s) => [s.beatId, s]));
  const f = sb.final;
  return (
    <div className="flex flex-col gap-5">
      <Table data-testid="production-pack" aria-label="Production pack">
        <TableHeader><TableRow><TableHead className="w-8">#</TableHead><TableHead>Line</TableHead><TableHead>Shot</TableHead><TableHead>Sound</TableHead></TableRow></TableHeader>
        <TableBody>
          {beats.map((b, i) => (
            <TableRow key={b.id}>
              <TableCell className="text-muted-foreground">{i + 1}</TableCell>
              <TableCell lang="te" className="min-w-56">{b.line}</TableCell>
              <TableCell className="min-w-40 text-muted-foreground">{shots.get(b.id)?.shot ?? "–"}</TableCell>
              <TableCell className="min-w-32 text-muted-foreground">{sb.audio?.cues.filter((c) => c.beatId === b.id).map((c) => c.cue).join(", ") || "Voice"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {f && (
        <dl className="grid gap-3 sm:grid-cols-2">
          {[["Title", f.title], ["Thumbnail text", f.thumbnail], ["Pinned comment", f.pinnedComment], ["End card", f.endCard], ["Post", project.postOn]].filter(([, v]) => v).map(([k, v]) => (
            <div key={k} className="rounded-lg bg-secondary/60 p-3"><dt className="text-xs text-muted-foreground">{k}</dt><dd lang="te">{v}</dd></div>
          ))}
        </dl>
      )}
      <div className="rounded-lg border border-dashed p-4">
        <div className="text-sm text-muted-foreground">To build it, open Claude Code in the project folder on your Mac and paste:</div>
        <code className="mt-2 block font-mono text-sm">Build “{project.title}” from Shorts studio ({project.id})</code>
      </div>
    </div>
  );
}

export const STAGE_BODY = { idea: IdeaBody, angles: AnglesBody, research: ResearchBody, story: StoryBody, scenes: ScenesBody, audio: AudioBody, final: FinalBody };
