export type VideoType = "News" | "Devotion" | "Places";

/** Where a set of numbers came from, and when. */
export type Provenance = {
  source: "live" | "snapshot";
  /** Who supplied the numbers, e.g. "vidIQ" or "YouTube Analytics API". */
  via: string;
  /** ISO time the numbers were pulled. */
  asOf: string;
  error?: string;
};

export type Account = {
  id: string;
  platform: "youtube" | "instagram";
  name: string;
  handle: string;
  url: string;
  /** "connected": data flows in. "pending": planned, not linked yet. */
  status: "connected" | "pending";
};

export type Video = {
  id: string;
  channelId: string;
  title: string;
  publishedAt: string;
  type: VideoType;
  isShort: boolean;
  views: number;
  engaged: number;
  likes: number;
  shares: number;
  subs: number;
};

export type Reel = {
  id: string;
  accountId: string;
  title: string;
  postedAt: string;
  views: number;
  shares: number;
  watchSec: number | null;
  skip: number | null;
};

/** One YouTube channel's numbers. */
export type YouTubeChannelData = Provenance & {
  channelId: string;
  subscribers: number;
  videos: Video[];
  formats: { shorts: number; longform: number };
  traffic: { label: string; views: number }[];
};

/** One Instagram account's numbers. */
export type InstagramAccountData = Provenance & {
  accountId: string;
  reels: Reel[];
};
