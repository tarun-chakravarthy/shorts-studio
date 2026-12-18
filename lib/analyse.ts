import type { InstagramData, Video, VideoType, YouTubeData } from "./types";

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const fmt = (n: number) => n.toLocaleString("en-AU");

export type Mix = { type: VideoType; engagedPct: number; views: number; shares: number; subs: number; likes: number; count: number };

export function analyse(yt: YouTubeData, ig: InstagramData) {
  const shorts = yt.videos.filter((v) => v.isShort);
  const latest = shorts[0]?.publishedAt;
  const from = latest ? new Date(new Date(latest).getTime() - 30 * 864e5).toISOString().slice(0, 10) : "";
  const recent = shorts.filter((v) => v.publishedAt >= from && v.views > 0);

  const types: VideoType[] = ["News", "Devotion", "Places"];
  const mix: Mix[] = types
    .map((type) => {
      const vs = recent.filter((v) => v.type === type);
      const sum = (k: keyof Video) => vs.reduce((a, v) => a + (v[k] as number), 0);
      return { type, count: vs.length, views: sum("views"), engagedPct: pct(sum("engaged"), sum("views")), shares: sum("shares"), subs: sum("subs"), likes: sum("likes") };
    })
    .filter((m) => m.count > 0)
    .sort((a, b) => b.engagedPct - a.engagedPct);

  const total90 = yt.formats.shorts + yt.formats.longform;
  const feed = yt.traffic.find((t) => t.label === "Shorts feed")?.views || 0;
  const trafficTotal = yt.traffic.reduce((a, t) => a + t.views, 0);
  const bestReel = [...ig.reels].sort((a, b) => b.shares - a.shares)[0];

  const kpis = [
    { label: "YouTube views, 90 days", value: fmt(total90), sub: `${pct(yt.formats.shorts, total90)}% from Shorts` },
    { label: "From the Shorts feed", value: `${pct(feed, trafficTotal)}%`, sub: "of YouTube views" },
    { label: "Best Instagram Reel", value: bestReel ? fmt(bestReel.views) : "–", sub: bestReel ? `${bestReel.title} · ${fmt(bestReel.shares)} shares` : "" },
    { label: "Subscribers", value: fmt(yt.subscribers), sub: "YouTube" },
  ];

  const findings: string[] = [];
  const top = mix[0], low = mix[mix.length - 1];
  if (bestReel && bestReel.shares > 20)
    findings.push(`Your most shared piece is "${bestReel.title}": ${fmt(bestReel.views)} Instagram views and ${fmt(bestReel.shares)} shares. Shares are what grow a small channel, so make more like it.`);
  if (top) findings.push(`${top.type} Shorts hold viewers best: ${top.engagedPct}% of views are engaged, with ${fmt(top.shares)} shares and ${fmt(top.subs)} new subscribers in the last 30 days of uploads.`);
  if (low && low !== top && low.engagedPct < 20)
    findings.push(`${low.type} clips get shown, then swiped: only ${low.engagedPct}% of views are engaged. Give them a useful or surprising angle, or drop them.`);
  if (pct(yt.formats.longform, total90) < 10)
    findings.push(`Long-form got ${fmt(yt.formats.longform)} views in 90 days against ${fmt(yt.formats.shorts)} for Shorts. Post the Short only for now.`);
  if (pct(feed, trafficTotal) > 70)
    findings.push(`${pct(feed, trafficTotal)}% of views come from the Shorts feed, not search. The first 2 seconds and how shareable it is matter more than tags.`);

  return { kpis, mix, recent, findings, from };
}
