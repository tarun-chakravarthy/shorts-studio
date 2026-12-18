import type { InstagramAccountData, YouTubeChannelData } from "./types";

// Pulled once from vidIQ on 18 Dec 2026 at 1:49 pm Sydney time. Shown until live API keys are set.
const AS_OF = "2026-12-18T02:49:00Z";
const YT = "UCFVbKqbY6UyqelbWn0KfDIA";
const IG = "29476908641970085";

export const youtubeSnapshot: YouTubeChannelData = {
  source: "snapshot",
  via: "vidIQ",
  asOf: AS_OF,
  channelId: YT,
  subscribers: 125,
  formats: { shorts: 12034, longform: 211 },
  traffic: [
    { label: "Shorts feed", views: 10993 },
    { label: "YouTube search", views: 506 },
    { label: "Subscribers", views: 276 },
    { label: "External", views: 209 },
    { label: "Channel page", views: 151 },
    { label: "Other", views: 110 },
  ],
  videos: [
    { id: "GW-ZwBEV7tI", channelId: YT, title: "Australia Under Cyber Attack · 1.4 crore records leaked", publishedAt: "2026-12-14", type: "News", isShort: true, views: 1235, engaged: 557, likes: 21, shares: 11, subs: 4 },
    { id: "TfO6yQZaLS4", channelId: YT, title: "Australia Under Cyber Attack: What's New This Time?", publishedAt: "2026-12-11", type: "News", isShort: true, views: 501, engaged: 258, likes: 15, shares: 15, subs: 2 },
    { id: "9XBglDtw6js", channelId: YT, title: "Planning a camping trip for Christmas or New Year?", publishedAt: "2026-12-10", type: "Places", isShort: true, views: 1159, engaged: 124, likes: 3, shares: 1, subs: 0 },
    { id: "9cVyThD3J5w", channelId: YT, title: "Dashavataram Dhwani · 10 avatars of Lord Vishnu in 20 seconds", publishedAt: "2026-12-09", type: "Devotion", isShort: true, views: 1605, engaged: 585, likes: 49, shares: 10, subs: 4 },
    { id: "cSCwJVegCeE", channelId: YT, title: "This Isn't Christmas Lights, It's Vivid Sydney!", publishedAt: "2026-12-07", type: "Places", isShort: true, views: 149, engaged: 32, likes: 3, shares: 0, subs: 0 },
    { id: "BHPfDZu_6LE", channelId: YT, title: "Australia's Giant Sheep · The Big Merino, Goulburn", publishedAt: "2026-12-05", type: "Places", isShort: true, views: 1216, engaged: 154, likes: 6, shares: 0, subs: 0 },
    { id: "ZzHns6eKmxs", channelId: YT, title: "The Journey to Tirumala · 3,500 steps", publishedAt: "2026-12-04", type: "Devotion", isShort: true, views: 1213, engaged: 379, likes: 33, shares: 0, subs: 0 },
    { id: "_w3aVC4KUvw", channelId: YT, title: "Gopinathas, Ultimo · hidden food spot in Sydney", publishedAt: "2026-12-02", type: "Places", isShort: true, views: 14, engaged: 7, likes: 1, shares: 0, subs: 0 },
    { id: "MRBG9RaAcKY", channelId: YT, title: "Kotappakonda Prabhalu · a celebration of devotion", publishedAt: "2026-11-30", type: "Devotion", isShort: true, views: 1277, engaged: 442, likes: 84, shares: 1, subs: 0 },
    { id: "j_eX7wsKJ-Q", channelId: YT, title: "Arunachala · Every Step, A Blessing", publishedAt: "2026-11-29", type: "Devotion", isShort: true, views: 1456, engaged: 501, likes: 108, shares: 1, subs: 1 },
    { id: "qxtPHS1p004", channelId: YT, title: "Minto Shiva Temple · Hara Hara Maha Dev", publishedAt: "2026-11-28", type: "Devotion", isShort: true, views: 1942, engaged: 1001, likes: 104, shares: 4, subs: 2 },
    { id: "DPzoT95mxnw", channelId: YT, title: "Harom Hara · AI Gen", publishedAt: "2026-11-27", type: "Devotion", isShort: true, views: 49, engaged: 25, likes: 3, shares: 0, subs: 0 },
    { id: "_F2KvuaB0Rk", channelId: YT, title: "Sydney Murugan Temple · Karthika Pournami", publishedAt: "2026-11-24", type: "Devotion", isShort: true, views: 17, engaged: 11, likes: 3, shares: 0, subs: 0 },
  ],
};

export const instagramSnapshot: InstagramAccountData = {
  source: "snapshot",
  via: "vidIQ",
  asOf: AS_OF,
  accountId: IG,
  reels: [
    { id: "Dg8slbEy6mB", accountId: IG, title: "Australia Under Cyber Attack", postedAt: "2026-12-15", views: 10468, shares: 352, watchSec: 19.0, skip: 48.7 },
    { id: "DgH7epzBRbH", accountId: IG, title: "Sydney Murugan Temple · Karthika Pournami", postedAt: "2026-11-24", views: 1245, shares: 1, watchSec: 4.3, skip: 66.3 },
    { id: "DgU-_tjh52P", accountId: IG, title: "Arunachala Girivalam", postedAt: "2026-11-29", views: 344, shares: 39, watchSec: 5.4, skip: 67.7 },
    { id: "DgXVDCeB39r", accountId: IG, title: "Kotappakonda Prabhalu", postedAt: "2026-11-30", views: 321, shares: 1, watchSec: 5.0, skip: 57.7 },
    { id: "DP8ui9WgSLa", accountId: IG, title: "Diwali at Phantom Street", postedAt: "2025-10-18", views: 268, shares: 0, watchSec: 7.8, skip: 48.2 },
    { id: "Dgw8tDVv2y_", accountId: IG, title: "Wisemans Ferry camping", postedAt: "2026-12-10", views: 132, shares: 1, watchSec: 7.2, skip: 69.4 },
    { id: "DgpZu1zy4En", accountId: IG, title: "Vivid Sydney", postedAt: "2026-12-07", views: 131, shares: 0, watchSec: 4.1, skip: 80.4 },
    { id: "DhAiqcTSFp8", accountId: IG, title: "Kashmir family story", postedAt: "2026-12-16", views: 112, shares: 0, watchSec: 7.4, skip: 80.2 },
  ],
};
