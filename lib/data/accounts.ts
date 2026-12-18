import type { Account } from "./types";

/**
 * The channels and accounts the studio groups together.
 * Add the second YouTube channel's id and set status "connected" once it's linked.
 */
export const ACCOUNTS: Account[] = [
  { id: "UCFVbKqbY6UyqelbWn0KfDIA", platform: "youtube", name: "Mr_Teee", handle: "@mr_tcd", url: "https://www.youtube.com/@mr_tcd", status: "connected" },
  { id: "youtube-2", platform: "youtube", name: "Second channel", handle: "Not linked yet", url: "", status: "pending" },
  { id: "29476908641970085", platform: "instagram", name: "Mr_Teee", handle: "@mr_teee_insta", url: "https://www.instagram.com/mr_teee_insta/", status: "connected" },
];

export const accountsFor = (platform: Account["platform"]) => ACCOUNTS.filter((a) => a.platform === platform);
