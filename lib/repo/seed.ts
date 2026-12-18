import type { Project } from "@/lib/db/schema";

const at = new Date("2026-12-18T03:30:00Z");
const base = { createdAt: at, updatedAt: at, postOn: null, series: null as string | null, why: null as string | null };

const parcelLines: [string, string][] = [
  ["\"మీ parcel deliver కాలేదు… ఈ link click చేయండి.\" ఈ SMS వచ్చిందా? ఆగండి!", "Hook"],
  ["Christmas rush లో scammers Australia Post, courier companies పేరుతో fake texts పంపిస్తున్నారు.", "Context"],
  ["2025 లో January నుంచి October వరకే, Scamwatch కి 5,690 parcel scam reports వచ్చాయి.", "Proof"],
  ["Trick simple… \"redelivery fee కట్టండి\", \"address update చేయండి\" అంటారు.", "How it works"],
  ["Link open చేస్తే fake website. మీ card details నేరుగా scammer చేతికి.", "The risk"],
  ["Rule ఒక్కటే: SMS లో link ఎప్పుడూ click చేయకండి. Tracking కావాలంటే official app లోనే చూడండి.", "The rule"],
  ["Scam text వస్తే… block చేయండి, delete చేయండి, scamwatch.gov.au లో report చేయండి.", "What to do"],
  ["ఇప్పటికే card details ఇచ్చేశారా? వెంటనే మీ bank కి call చేయండి.", "If you clicked"],
  ["ఈ video మీ family WhatsApp group లో share చేయండి. ఒక్కరిని కాపాడినా చాలు.", "Share ask"],
];

/** Starting projects. Loaded into the database by `npm run db:seed`, and shown as-is when there is no database. */
export const seedProjects: Project[] = [
  {
    ...base,
    id: "parcel-scam-te",
    title: "Christmas Parcel Scam! ఈ SMS వస్తే click చేయకండి",
    series: "Scam alerts",
    stage: "story",
    status: "review",
    priority: 100,
    why: "Follow-up to your cyber attack Reel: 10,468 views and 352 shares. Parcel scam texts peak before Christmas.",
    postOn: "Fri 19 Dec, 7–8 pm AEDT",
    storyboard: {
      idea: { text: "Parcel scam texts peak before Christmas. Warn Telugu families in Australia before they click." },
      angles: {
        picked: "the-text",
        options: [
          { id: "the-text", title: "The text you'll get", hook: "Open on the fake SMS itself, word for word.", why: "People recognise it instantly, so they stop scrolling." },
          { id: "the-number", title: "The number", hook: "Lead with Scamwatch's 5,690 reports in ten months.", why: "A big official number earns trust fast." },
          { id: "clicked", title: "I already clicked", hook: "Start with what to do if you've tapped the link.", why: "Useful for the people most at risk, but a heavier opening." },
        ],
      },
      research: {
        similar: [
          { title: "Australia Under Cyber Attack (your Reel)", url: "https://www.instagram.com/reel/Dg8slbEy6mB/", channel: "@mr_teee_insta", views: 10468, takeaway: "Calm explainer, one big number, share ask at the end. 352 shares, your best piece." },
        ],
        verdict: "follow format",
        reasoning: "Your own cyber attack Reel is the closest match and your best performer: same audience, same worry. Follow its format; the new part is the fake SMS as the opening shot. Other creators' videos on this topic haven't been checked yet.",
        sources: [
          "https://www.accc.gov.au/media-release/keep-this-festive-season-stress-free-with-scam-safety-checks",
          "https://afp.gov.au/news-centre/media-release/christmas-buyers-beware-fake-delivery-scams",
          "https://www.acma.gov.au/articles/2024-11/get-scam-savvy-holiday-season",
        ],
      },
      story: {
        concept: "A fake 'missed delivery' text arrives on screen, gets a red SCAM stamp, then three calm cards: how it works, the one rule, what to do. Ends with a share ask for family groups.",
        format: "45-second calm explainer, Telugu voiceover",
        lengthSec: 45,
        beats: parcelLines.map(([line, purpose], i) => ({ id: `b${i + 1}`, line, purpose })),
        feasibility: "Everything is cards, a phone mockup and text, so Claude Code can build it all. No new filming needed.",
      },
    },
  },
  {
    ...base,
    id: "nye-sydney-te",
    title: "New Year's Eve in Sydney: rules and tips in Telugu",
    series: "Alerts and explainers",
    stage: "angles",
    status: "review",
    priority: 80,
    why: "Timely for 31 Dec and useful to share. Film by 29 Dec.",
    storyboard: {
      idea: { text: "A useful New Year's Eve guide for Telugu families going to the Sydney fireworks." },
      angles: {
        options: [
          { id: "where", title: "Where to watch with family", hook: "Three spots that suit families with kids.", why: "The most searched question, and easy to film." },
          { id: "rules", title: "Rules that get you turned away", hook: "What you can't bring, before you queue for hours.", why: "Saves people a wasted night, so it gets shared." },
          { id: "home", title: "Getting home after midnight", hook: "How to avoid the post-fireworks crush.", why: "Practical, and few creators cover it." },
        ],
      },
    },
  },
  {
    ...base,
    id: "aus-shock-te",
    title: "Things normal in Australia that shock Telugu people",
    series: "Alerts and explainers",
    stage: "idea",
    status: "review",
    priority: 60,
    why: "This 'abroad' format is breaking out: an 8K-subscriber Telugu creator in Australia hit 108K views.",
    storyboard: { idea: { text: "Everyday things in Australia that surprise people from Andhra and Telangana." } },
  },
  {
    ...base,
    id: "cyber-attack-te",
    title: "Australia Under Cyber Attack · 1.4 crore records leaked",
    series: "Alerts and explainers",
    stage: "final",
    status: "posted",
    priority: 0,
    why: "Posted 14 Dec. Your best piece so far.",
    storyboard: {},
  },
];
