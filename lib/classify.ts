import type { VideoType } from "./types";

// Edit these word lists to change how videos are grouped.
const NEWS = /cyber|attack|scam|leak|breach|hack|news|explain|alert|rule|visa|law|price|cost|warning|update/i;
const DEVOTION =
  /temple|shiva|siva|vishnu|krishna|rama|ram\b|ganesh|ganapati|murugan|murgan|shanmukha|tirumala|venkateswara|arunachal|girivalam|devotion|devotional|pooja|puja|hara|mahadev|dashavat|avatar|prabhalu|kotappakonda|hanuman|god|divine|bhakti|karthika/i;

export function classify(title: string): VideoType {
  if (NEWS.test(title)) return "News";
  if (DEVOTION.test(title)) return "Devotion";
  return "Places";
}
