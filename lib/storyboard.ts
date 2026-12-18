import { z } from "zod";

/** The seven stages a Short moves through. Each one builds on the one before. */
export const STAGES = [
  { id: "idea", label: "Idea", job: "Write down the raw idea in a line or two." },
  { id: "angles", label: "Angles", job: "Claude suggests hooks and directions. You pick one." },
  { id: "research", label: "Research", job: "What already exists, and a verdict: improve it, take a new angle, or follow its format." },
  { id: "story", label: "Story", job: "The concept and a beat-by-beat script, checked against what Claude Code can build." },
  { id: "scenes", label: "Scenes", job: "One shot per beat, and where each shot comes from." },
  { id: "audio", label: "Audio", job: "Voice, music and sound effects, placed on the beats." },
  { id: "final", label: "Final draft", job: "Everything in one production pack, with the posting kit." },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export const STAGE_IDS = STAGES.map((s) => s.id) as [StageId, ...StageId[]];
export const stageIndex = (id: StageId) => STAGE_IDS.indexOf(id);
export const nextStage = (id: StageId): StageId | null => STAGE_IDS[stageIndex(id) + 1] ?? null;
export const stageLabel = (id: StageId) => STAGES[stageIndex(id)].label;

/** draft: still being filled. review: waiting for your yes. ready: final draft approved, ready to build. posted: live. */
export const STATUSES = ["draft", "review", "ready", "posted"] as const;
export type Status = (typeof STATUSES)[number];

const text = (max = 2000) => z.string().trim().max(max);

export const angleSchema = z.object({ id: text(40), title: text(140), hook: text(300), why: text(400) });
export const similarSchema = z.object({ title: text(200), url: z.string().url().optional(), channel: text(100).optional(), views: z.number().int().nonnegative().optional(), takeaway: text(400) });
export const beatSchema = z.object({ id: text(40), line: text(400), purpose: text(120) });
export const sceneSchema = z.object({
  beatId: text(40),
  shot: text(300),
  source: z.enum(["your footage", "still image", "text card", "screen capture", "ai clip"]),
  /** Can Claude Code (ffmpeg, captions, cards, stills) build it without paid tools? */
  buildable: z.enum(["yes", "with your footage", "needs paid ai"]),
});
export const cueSchema = z.object({ beatId: text(40), kind: z.enum(["sfx", "music", "silence"]), cue: text(200) });

export const storyboardSchema = z.object({
  idea: z.object({ text: text(1000), notes: text(1000).optional() }).optional(),
  angles: z.object({ options: z.array(angleSchema).max(6), picked: text(40).optional() }).optional(),
  research: z
    .object({
      similar: z.array(similarSchema).max(8),
      verdict: z.enum(["improve", "new angle", "follow format"]).optional(),
      reasoning: text(800).optional(),
      sources: z.array(z.string().url()).max(10).optional(),
    })
    .optional(),
  story: z.object({ concept: text(600), format: text(200), lengthSec: z.number().int().min(5).max(180), beats: z.array(beatSchema).max(16), feasibility: text(600).optional() }).optional(),
  scenes: z.object({ shots: z.array(sceneSchema).max(16) }).optional(),
  audio: z.object({ voice: text(200), music: text(200), cues: z.array(cueSchema).max(24) }).optional(),
  final: z.object({ title: text(120), thumbnail: text(80), pinnedComment: text(300), endCard: text(120).optional(), hashtags: z.array(text(40)).max(10).optional() }).optional(),
});

export type Storyboard = z.infer<typeof storyboardSchema>;
/** A partial update for one or more stages. Each stage given replaces that stage. */
export const storyboardPatch = storyboardSchema.partial();

/** One line that sums up a finished stage, shown when it's folded. */
export function stageSummary(stage: StageId, sb: Storyboard): string | null {
  switch (stage) {
    case "idea":
      return sb.idea?.text ?? null;
    case "angles": {
      const a = sb.angles?.options.find((o) => o.id === sb.angles?.picked);
      return a ? `${a.title}: ${a.hook}` : sb.angles ? `${sb.angles.options.length} angles to choose from` : null;
    }
    case "research":
      return sb.research ? `${sb.research.verdict ? `Verdict: ${sb.research.verdict}. ` : ""}${sb.research.similar.length} similar ${sb.research.similar.length === 1 ? "piece" : "pieces"} looked at` : null;
    case "story":
      return sb.story ? `${sb.story.format} · ${sb.story.beats.length} beats · ~${sb.story.lengthSec} s` : null;
    case "scenes":
      return sb.scenes ? `${sb.scenes.shots.length} shots · ${sb.scenes.shots.filter((s) => s.buildable === "yes").length} Claude Code can build alone` : null;
    case "audio":
      return sb.audio ? `${sb.audio.voice} · ${sb.audio.music} · ${sb.audio.cues.length} cues` : null;
    case "final":
      return sb.final ? sb.final.title : null;
  }
}

/** Whether a stage has what it needs before you can move on. */
export function stageReady(stage: StageId, sb: Storyboard): boolean {
  switch (stage) {
    case "idea":
      return Boolean(sb.idea?.text);
    case "angles":
      return Boolean(sb.angles?.picked);
    case "research":
      return Boolean(sb.research?.verdict);
    case "story":
      return Boolean(sb.story?.beats.length);
    case "scenes":
      return Boolean(sb.scenes?.shots.length);
    case "audio":
      return Boolean(sb.audio);
    case "final":
      return Boolean(sb.final);
  }
}

/** What Claude Code can and can't do, so Story and Scenes stay buildable. */
export const CLAUDE_CODE_LIMITS =
  "Claude Code edits with ffmpeg on the creator's Mac: cuts, trims, reframing to 9:16, text cards, captions from Whisper, slow zooms on stills, maps and simple shapes, and laying a voiceover and music bed. It can't film, can't make realistic generated footage without a paid AI video tool, and fancy motion graphics take extra rounds.";

/** A ready prompt for claude.ai that fills one stage, with everything decided so far. */
export function askClaudePrompt(p: { id: string; title: string; stage: StageId; storyboard: Storyboard }, appUrl: string) {
  const s = STAGES[stageIndex(p.stage)];
  const decided = STAGES.slice(0, stageIndex(p.stage))
    .map((st) => `- ${st.label}: ${stageSummary(st.id, p.storyboard) ?? "(empty)"}`)
    .join("\n");
  return [
    `Fill the "${s.label}" stage of my Shorts studio project "${p.title}" (id ${p.id}).`,
    `Stage job: ${s.job}`,
    decided ? `Decided so far:\n${decided}` : "",
    `Channel: Telugu creator in Sydney. Niche: Australia in Telugu, what matters, explained simply. Voiceover in natural Tenglish.`,
    p.stage === "story" || p.stage === "scenes" ? `Keep it buildable: ${CLAUDE_CODE_LIMITS}` : "",
    p.stage === "research" ? "Look for real, similar videos and Reels and check the numbers. Don't invent any." : "",
    `Save it with PATCH ${appUrl}/api/projects/${p.id}, header "Authorization: Bearer $SHORTS_STUDIO_API_KEY", body {"storyboard": {"${p.stage}": …}}, matching the storyboard schema in lib/storyboard.ts. If you can't call the API, give me the JSON instead.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}
