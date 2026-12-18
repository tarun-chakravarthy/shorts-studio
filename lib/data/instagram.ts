import { instagramSnapshot } from "./snapshot";
import type { InstagramAccountData, Reel } from "./types";

const REVALIDATE = 3600;
const V = process.env.IG_API_VERSION || "v23.0";

async function get(path: string) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`https://graph.instagram.com/${V}/${path}${sep}access_token=${process.env.IG_ACCESS_TOKEN}`, {
    next: { revalidate: REVALIDATE },
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`Instagram: ${j.error?.message || res.status}`);
  return j;
}

async function insights(id: string) {
  // Ask for each metric; Meta rejects the whole call if one is unsupported, so fall back to views only.
  try {
    return await get(`${id}/insights?metric=views,shares,ig_reels_avg_watch_time`);
  } catch {
    try { return await get(`${id}/insights?metric=views`); } catch { return { data: [] }; }
  }
}

/** Every connected Instagram account's numbers. */
export async function getInstagram(): Promise<InstagramAccountData[]> {
  return [await getAccount()];
}

async function getAccount(): Promise<InstagramAccountData> {
  if (!process.env.IG_ACCESS_TOKEN) return instagramSnapshot;
  try {
    const me = await get("me?fields=user_id");
    const media = await get("me/media?fields=id,caption,media_product_type,timestamp&limit=25");
    const reels = (media.data || []).filter((m: any) => m.media_product_type === "REELS");
    const rows: Reel[] = await Promise.all(
      reels.map(async (m: any) => {
        const ins = await insights(m.id);
        const val = (n: string) => ins.data?.find((d: any) => d.name === n)?.values?.[0]?.value ?? null;
        const watch = val("ig_reels_avg_watch_time");
        return {
          id: m.id,
          accountId: String(me.user_id ?? me.id),
          title: (m.caption || "Untitled").split("\n")[0].replace(/#\S+/g, "").trim().slice(0, 70) || "Untitled",
          postedAt: m.timestamp.slice(0, 10),
          views: val("views") ?? 0,
          shares: val("shares") ?? 0,
          watchSec: watch == null ? null : Math.round(watch / 100) / 10,
          skip: null,
        };
      })
    );
    rows.sort((a, b) => b.views - a.views);
    return { source: "live", via: "Instagram API", asOf: new Date().toISOString(), accountId: String(me.user_id ?? me.id), reels: rows };
  } catch (e: any) {
    return { ...instagramSnapshot, error: e.message };
  }
}
