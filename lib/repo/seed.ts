import type { Project } from "@/lib/db/schema";

const at = new Date("2026-12-18T03:30:00Z");
const base = { createdAt: at, updatedAt: at, titleEn: null, script: null, approach: null, thumbnail: null, pinnedComment: null, endCard: null, postOn: null, sources: [] as string[] };

/** Starting projects. Loaded into the database by `npm run db:seed`, and shown as-is when there is no database. */
export const seedProjects: Project[] = [
  {
    ...base,
    id: "parcel-scam-te",
    title: "Christmas Parcel Scam! ఈ SMS వస్తే click చేయకండి",
    titleEn: "Christmas Parcel Scam: Don't Click That Text",
    series: "Scam alerts",
    step: "script",
    priority: 100,
    why: "Follow-up to your cyber attack Reel: 10,468 views and 352 shares. Parcel scam texts peak before Christmas.",
    postOn: "Fri 19 Dec, 7–8 pm AEDT",
    thumbnail: "ఈ SMS click చేయకండి!",
    pinnedComment: "మీకు ఇలాంటి SMS వచ్చిందా? Comment లో చెప్పండి 👇 Report: scamwatch.gov.au",
    endCard: "Share చేయండి, family ని కాపాడండి 🙏",
    approach: "Calm explainer: fake 'missed delivery' SMS on a phone as the hook, red SCAM stamp, red flags as cards, a 3-step 'what to do' card, then a share ask.",
    script: [
      "\"మీ parcel deliver కాలేదు… ఈ link click చేయండి.\" ఈ SMS వచ్చిందా? ఆగండి!",
      "Christmas rush లో scammers Australia Post, courier companies పేరుతో fake texts పంపిస్తున్నారు.",
      "2025 లో January నుంచి October వరకే, Scamwatch కి 5,690 parcel scam reports వచ్చాయి.",
      "Trick simple… \"redelivery fee కట్టండి\", \"address update చేయండి\" అంటారు.",
      "Link open చేస్తే fake website. మీ card details నేరుగా scammer చేతికి.",
      "Rule ఒక్కటే: SMS లో link ఎప్పుడూ click చేయకండి. Tracking కావాలంటే official app లోనే చూడండి.",
      "Scam text వస్తే… block చేయండి, delete చేయండి, scamwatch.gov.au లో report చేయండి.",
      "ఇప్పటికే card details ఇచ్చేశారా? వెంటనే మీ bank కి call చేయండి.",
      "ఈ video మీ family WhatsApp group లో share చేయండి. ఒక్కరిని కాపాడినా చాలు.",
    ].join("\n"),
    sources: [
      "https://www.accc.gov.au/media-release/keep-this-festive-season-stress-free-with-scam-safety-checks",
      "https://afp.gov.au/news-centre/media-release/christmas-buyers-beware-fake-delivery-scams",
      "https://www.acma.gov.au/articles/2024-11/get-scam-savvy-holiday-season",
    ],
  },
  {
    ...base,
    id: "nye-sydney-te",
    title: "New Year's Eve in Sydney: rules and tips in Telugu",
    series: "Alerts and explainers",
    step: "idea",
    priority: 80,
    why: "Timely for 31 Dec: where to watch, what you can't bring, transport. Useful and shareable. Film by 29 Dec.",
  },
  {
    ...base,
    id: "aus-shock-te",
    title: "Things normal in Australia that shock Telugu people",
    series: "Alerts and explainers",
    step: "idea",
    priority: 60,
    why: "This 'abroad' format is breaking out: an 8K-subscriber Telugu creator in Australia hit 108K views.",
  },
  {
    ...base,
    id: "cyber-attack-te",
    title: "Australia Under Cyber Attack · 1.4 crore records leaked",
    series: "Alerts and explainers",
    step: "done",
    priority: 0,
    why: "Posted 14 Dec. Your best piece so far.",
  },
];
