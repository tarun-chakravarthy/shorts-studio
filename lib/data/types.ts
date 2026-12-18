export type VideoType = "News" | "Devotion" | "Places";

export type Video = {
  id: string;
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
  title: string;
  postedAt: string;
  views: number;
  shares: number;
  watchSec: number | null;
  skip: number | null;
};

export type YouTubeData = {
  source: "live" | "snapshot";
  error?: string;
  subscribers: number;
  videos: Video[];
  formats: { shorts: number; longform: number };
  traffic: { label: string; views: number }[];
};

export type InstagramData = {
  source: "live" | "snapshot";
  error?: string;
  reels: Reel[];
};
