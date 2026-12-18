import "server-only";
import { cache } from "react";
import { getInstagram } from "@/lib/data/instagram";
import { SNAPSHOT_DATE } from "@/lib/data/snapshot";
import type { InstagramData, Video, VideoType, YouTubeData } from "@/lib/data/types";
import { getYouTube } from "@/lib/data/youtube";
import { fmt, pct } from "@/lib/utils";

export type TypeMix = { type: VideoType; count: number; views: number; engagedPct: number; likes: number; shares: number; subs: number };

export type Insights = {
  sources: { youtube: YouTubeData["source"]; instagram: InstagramData["source"]; snapshotDate: string; errors: string[] };
  kpis: { id: string; label: string; value: string; sub: string }[];
  mix: TypeMix[];
  mixFrom: string;
  recentShorts: (Video & { engagedPct: number })[];
  formats: YouTubeData["formats"];
  traffic: YouTubeData["traffic"];
  reels: InstagramData["reels"];
  findings: string[];
};

const TYPES: VideoType[] = ["News", "Devotion", "Places"];

export function analyse(yt: YouTubeData, ig: InstagramData): Insights {
  const shorts = yt.videos.filter((v) => v.isShort);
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

  const total90 = yt.formats.shorts + yt.formats.longform;
  const trafficTotal = yt.traffic.reduce((a, t) => a + t.views, 0);
  const feedPct = pct(yt.traffic.find((t) => t.label === "Shorts feed")?.views ?? 0, trafficTotal);
  const bestReel = [...ig.reels].sort((a, b) => b.shares - a.shares)[0];

  const findings: string[] = [];
  const top = mix[0];
  const low = mix.at(-1);
  if (bestReel && bestReel.shares > 20)
    findings.push(`Your most shared piece is "${bestReel.title}": ${fmt(bestReel.views)} Instagram views and ${fmt(bestReel.shares)} shares. Shares grow a small channel, so make more like it.`);
  if (top) findings.push(`${top.type} Shorts hold viewers best: ${top.engagedPct}% of views are engaged, with ${fmt(top.shares)} shares and ${fmt(top.subs)} new subscribers.`);
  if (low && low !== top && low.engagedPct < 20)
    findings.push(`${low.type} clips get shown, then swiped: only ${low.engagedPct}% of views are engaged. Give them a useful angle, or drop them.`);
  if (pct(yt.formats.longform, total90) < 10)
    findings.push(`Long-form got ${fmt(yt.formats.longform)} views in 90 days against ${fmt(yt.formats.shorts)} for Shorts. Post the Short only for now.`);
  if (feedPct > 70) findings.push(`${feedPct}% of views come from the Shorts feed, not search: the first 2 seconds matter more than tags.`);

  return {
    sources: { youtube: yt.source, instagram: ig.source, snapshotDate: SNAPSHOT_DATE, errors: [yt.error, ig.error].filter(Boolean) as string[] },
    kpis: [
      { id: "views", label: "YouTube views, 90 days", value: fmt(total90), sub: `${pct(yt.formats.shorts, total90)}% from Shorts` },
      { id: "subs", label: "Subscribers", value: fmt(yt.subscribers), sub: "YouTube" },
      { id: "shares", label: "Shares, best Reel", value: bestReel ? fmt(bestReel.shares) : "–", sub: bestReel?.title ?? "" },
      { id: "feed", label: "From the Shorts feed", value: `${feedPct}%`, sub: "of YouTube views" },
    ],
    mix,
    mixFrom,
    recentShorts: recent.map((v) => ({ ...v, engagedPct: pct(v.engaged, v.views) })),
    formats: yt.formats,
    traffic: yt.traffic,
    reels: ig.reels,
    findings,
  };
}

/** One fetch per request, shared by every component that needs it. Upstream calls cache for an hour. */
export const getInsights = cache(async () => {
  const [yt, ig] = await Promise.all([getYouTube(), getInstagram()]);
  return analyse(yt, ig);
});
