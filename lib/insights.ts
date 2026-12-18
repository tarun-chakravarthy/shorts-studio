import "server-only";
import { cache } from "react";
import { accountsFor } from "@/lib/data/accounts";
import { getInstagram } from "@/lib/data/instagram";
import type { Account, InstagramAccountData, Provenance, Reel, Video, VideoType, YouTubeChannelData } from "@/lib/data/types";
import { getYouTube } from "@/lib/data/youtube";
import { fmt, pct } from "@/lib/utils";

export type Kpi = { id: string; label: string; value: string; sub: string };
export type TypeMix = { type: VideoType; count: number; views: number; engagedPct: number; likes: number; shares: number; subs: number };
/** An account in the group, with its own numbers if it's connected. */
export type AccountSummary = Account & { provenance?: Provenance; headline?: string; detail?: string };

export type YouTubeInsights = {
  accounts: AccountSummary[];
  provenance: Provenance[];
  kpis: Kpi[];
  mix: TypeMix[];
  mixFrom: string;
  recentShorts: (Video & { engagedPct: number; channelName: string })[];
  formats: { shorts: number; longform: number };
  traffic: { label: string; views: number }[];
  findings: string[];
};

export type InstagramInsights = {
  accounts: AccountSummary[];
  provenance: Provenance[];
  kpis: Kpi[];
  reels: (Reel & { accountName: string })[];
  findings: string[];
};

const TYPES: VideoType[] = ["News", "Devotion", "Places"];
const prov = ({ source, via, asOf, error }: Provenance): Provenance => ({ source, via, asOf, ...(error ? { error } : {}) });

export function analyseYouTube(channels: YouTubeChannelData[]): YouTubeInsights {
  const byId = new Map(channels.map((c) => [c.channelId, c]));
  const accounts = accountsFor("youtube").map((a): AccountSummary => {
    const c = byId.get(a.id);
    if (!c) return a;
    const v90 = c.formats.shorts + c.formats.longform;
    return { ...a, provenance: prov(c), headline: `${fmt(c.subscribers)} subscribers`, detail: `${fmt(v90)} views in 90 days` };
  });
  const name = (id: string) => accounts.find((a) => a.id === id)?.name ?? "Channel";

  const videos = channels.flatMap((c) => c.videos).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const shorts = videos.filter((v) => v.isShort);
  const latest = shorts[0]?.publishedAt;
  const mixFrom = latest ? new Date(Date.parse(latest) - 30 * 864e5).toISOString().slice(0, 10) : "";
  const recent = shorts.filter((v) => v.publishedAt >= mixFrom && v.views > 0);

  const mix = TYPES.map((type) => {
    const vs = recent.filter((v) => v.type === type);
    const sum = (k: "views" | "engaged" | "likes" | "shares" | "subs") => vs.reduce((a, v) => a + v[k], 0);
    return { type, count: vs.length, views: sum("views"), engagedPct: pct(sum("engaged"), sum("views")), likes: sum("likes"), shares: sum("shares"), subs: sum("subs") };
  })
    .filter((m) => m.count > 0)
    .sort((a, b) => b.engagedPct - a.engagedPct);

  const formats = { shorts: 0, longform: 0 };
  const traffic = new Map<string, number>();
  let subscribers = 0;
  for (const c of channels) {
    formats.shorts += c.formats.shorts;
    formats.longform += c.formats.longform;
    subscribers += c.subscribers;
    for (const t of c.traffic) traffic.set(t.label, (traffic.get(t.label) ?? 0) + t.views);
  }
  const trafficList = [...traffic].map(([label, views]) => ({ label, views })).sort((a, b) => b.views - a.views);
  const total90 = formats.shorts + formats.longform;
  const trafficTotal = trafficList.reduce((a, t) => a + t.views, 0);
  const feedPct = pct(traffic.get("Shorts feed") ?? 0, trafficTotal);
  const best = [...recent].sort((a, b) => b.views - a.views)[0];

  const findings: string[] = [];
  const top = mix[0];
  const low = mix.at(-1);
  if (top) findings.push(`${top.type} Shorts hold viewers best: ${top.engagedPct}% of views are engaged, with ${fmt(top.shares)} shares and ${fmt(top.subs)} new subscribers.`);
  if (low && low !== top && low.engagedPct < 20) findings.push(`${low.type} clips get shown, then swiped: only ${low.engagedPct}% of views are engaged. Give them a useful angle, or drop them.`);
  if (pct(formats.longform, total90) < 10) findings.push(`Long-form got ${fmt(formats.longform)} views in 90 days against ${fmt(formats.shorts)} for Shorts. Post the Short only for now.`);
  if (feedPct > 70) findings.push(`${feedPct}% of views come from the Shorts feed, not search: the first 2 seconds matter more than tags.`);

  const connected = accounts.filter((a) => a.status === "connected").length;
  return {
    accounts,
    provenance: channels.map(prov),
    kpis: [
      { id: "yt-views", label: "Views, 90 days", value: fmt(total90), sub: `${pct(formats.shorts, total90)}% from Shorts` },
      { id: "yt-subs", label: "Subscribers", value: fmt(subscribers), sub: `${connected} of ${accounts.length} channels connected` },
      { id: "yt-best", label: "Best recent Short", value: best ? fmt(best.views) : "–", sub: best?.title ?? "" },
      { id: "yt-feed", label: "From the Shorts feed", value: `${feedPct}%`, sub: "of views" },
    ],
    mix,
    mixFrom,
    recentShorts: recent.map((v) => ({ ...v, engagedPct: pct(v.engaged, v.views), channelName: name(v.channelId) })),
    formats,
    traffic: trafficList,
    findings,
  };
}

export function analyseInstagram(list: InstagramAccountData[]): InstagramInsights {
  const byId = new Map(list.map((a) => [a.accountId, a]));
  const accounts = accountsFor("instagram").map((a): AccountSummary => {
    const d = byId.get(a.id);
    if (!d) return a;
    return { ...a, provenance: prov(d), headline: `${d.reels.length} Reels tracked`, detail: `${fmt(d.reels.reduce((s, r) => s + r.views, 0))} views` };
  });
  const name = (id: string) => accounts.find((a) => a.id === id)?.name ?? "Account";
  const reels = list.flatMap((a) => a.reels.map((r) => ({ ...r, accountName: name(r.accountId) }))).sort((a, b) => b.views - a.views);

  const views = reels.reduce((s, r) => s + r.views, 0);
  const shares = reels.reduce((s, r) => s + r.shares, 0);
  const best = [...reels].sort((a, b) => b.shares - a.shares)[0];
  const watched = reels.filter((r) => r.watchSec != null);
  const avgWatch = watched.length ? watched.reduce((s, r) => s + (r.watchSec ?? 0), 0) / watched.length : null;
  const skipped = reels.filter((r) => r.skip != null);
  const avgSkip = skipped.length ? skipped.reduce((s, r) => s + (r.skip ?? 0), 0) / skipped.length : null;

  const findings: string[] = [];
  if (best && best.shares > 20)
    findings.push(`"${best.title}" is your most shared Reel: ${fmt(best.views)} views and ${fmt(best.shares)} shares, ${pct(best.shares, shares)}% of all your shares. Shares grow a small account, so make more like it.`);
  if (best && views) findings.push(`That one Reel is ${pct(best.views, views)}% of the views across the Reels shown here. The rest average ${fmt(Math.round((views - best.views) / Math.max(1, reels.length - 1)))} views each.`);
  if (avgSkip != null && best?.skip != null && best.skip < avgSkip - 5)
    findings.push(`Its skip rate was ${best.skip}% against an average of ${Math.round(avgSkip)}%: the first second held people. Copy its opening.`);
  if (avgWatch != null && best?.watchSec != null && best.watchSec > avgWatch * 2)
    findings.push(`People watched it for ${best.watchSec} s on average, against ${avgWatch.toFixed(1)} s across your Reels.`);

  return {
    accounts,
    provenance: list.map(prov),
    kpis: [
      { id: "ig-views", label: "Views, Reels shown", value: fmt(views), sub: `${reels.length} Reels` },
      { id: "ig-shares", label: "Shares, best Reel", value: best ? fmt(best.shares) : "–", sub: best?.title ?? "" },
      { id: "ig-watch", label: "Average watch time", value: avgWatch == null ? "–" : `${avgWatch.toFixed(1)} s`, sub: "per Reel" },
      { id: "ig-skip", label: "Average skip rate", value: avgSkip == null ? "–" : `${Math.round(avgSkip)}%`, sub: "lower is better" },
    ],
    reels,
    findings,
  };
}

/** One fetch per request, shared by every component that needs it. Upstream calls cache for an hour. */
export const getYouTubeInsights = cache(async () => analyseYouTube(await getYouTube()));
export const getInstagramInsights = cache(async () => analyseInstagram(await getInstagram()));
export const getInsights = cache(async () => {
  const [youtube, instagram] = await Promise.all([getYouTubeInsights(), getInstagramInsights()]);
  return { youtube, instagram };
});
