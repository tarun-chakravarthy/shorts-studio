import { classify } from "./classify";
import { youtubeSnapshot } from "./snapshot";
import type { Video, YouTubeChannelData } from "./types";

const REVALIDATE = 3600; // refresh at most once an hour

async function accessToken(): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
    next: { revalidate: REVALIDATE },
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`Google token: ${j.error_description || j.error || res.status}`);
  return j.access_token;
}

async function get(url: string, token: string) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, next: { revalidate: REVALIDATE } });
  const j = await res.json();
  if (!res.ok) throw new Error(`YouTube: ${j.error?.message || res.status}`);
  return j;
}

const day = (d: Date) => d.toISOString().slice(0, 10);
const secs = (iso: string) => {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/) || [];
  return (+(m[1] || 0)) * 3600 + (+(m[2] || 0)) * 60 + +(m[3] || 0);
};

const TRAFFIC: Record<string, string> = {
  SHORTS: "Shorts feed",
  YT_SEARCH: "YouTube search",
  SUBSCRIBER: "Subscribers",
  EXT_URL: "External",
  YT_CHANNEL: "Channel page",
};

/** Every connected channel's numbers. One Google token = one channel today; add more as they're linked. */
export async function getYouTube(): Promise<YouTubeChannelData[]> {
  return [await getChannel()];
}

async function getChannel(): Promise<YouTubeChannelData> {
  if (!process.env.GOOGLE_REFRESH_TOKEN || !process.env.GOOGLE_CLIENT_ID) return youtubeSnapshot;
  try {
    const token = await accessToken();
    const today = new Date();
    const end = day(today);
    const start90 = day(new Date(today.getTime() - 90 * 864e5));
    const A = "https://youtubeanalytics.googleapis.com/v2/reports?ids=channel==MINE";

    const [ch, perVideo, split, traffic] = await Promise.all([
      get("https://www.googleapis.com/youtube/v3/channels?part=contentDetails,statistics&mine=true", token),
      get(`${A}&startDate=2020-01-01&endDate=${end}&dimensions=video&metrics=views,engagedViews,likes,shares,subscribersGained&sort=-views&maxResults=200`, token),
      get(`${A}&startDate=${start90}&endDate=${end}&dimensions=creatorContentType&metrics=views`, token),
      get(`${A}&startDate=${start90}&endDate=${end}&dimensions=insightTrafficSourceType&metrics=views`, token),
    ]);

    const channel = ch.items?.[0];
    const uploads = channel?.contentDetails?.relatedPlaylists?.uploads;
    const pl = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}`, token);
    const ids: string[] = pl.items.map((i: any) => i.contentDetails.videoId);
    const meta = await get(`https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${ids.join(",")}`, token);

    const stats = new Map<string, number[]>();
    for (const r of perVideo.rows || []) stats.set(r[0], r.slice(1));

    const videos: Video[] = meta.items.map((v: any) => {
      const s = stats.get(v.id) || [0, 0, 0, 0, 0];
      return {
        id: v.id,
        channelId: channel.id,
        title: v.snippet.title,
        publishedAt: v.snippet.publishedAt.slice(0, 10),
        type: classify(v.snippet.title),
        isShort: secs(v.contentDetails.duration) <= 180,
        views: s[0], engaged: s[1], likes: s[2], shares: s[3], subs: s[4],
      };
    });
    videos.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

    const fm = Object.fromEntries((split.rows || []).map((r: any[]) => [r[0], r[1]]));
    const tr = new Map<string, number>();
    for (const [k, v] of traffic.rows || []) {
      const label = TRAFFIC[k] || "Other";
      tr.set(label, (tr.get(label) || 0) + v);
    }

    return {
      source: "live",
      via: "YouTube Analytics API",
      asOf: new Date().toISOString(),
      channelId: channel.id,
      subscribers: +(channel?.statistics?.subscriberCount || 0),
      videos,
      formats: { shorts: fm.shorts || 0, longform: (fm.videoOnDemand || 0) + (fm.liveStream || 0) },
      traffic: [...tr].map(([label, views]) => ({ label, views })).sort((a, b) => b.views - a.views),
    };
  } catch (e: any) {
    return { ...youtubeSnapshot, error: e.message };
  }
}
