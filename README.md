# Shorts studio

Mr_Teee's studio: what needs you today, what's working on YouTube and Instagram, and what to make next. Data comes straight from your own accounts, so it costs no vidIQ credits.

## Stack
- **Next.js 15** (App Router, React 19, TypeScript, server components, hourly caching)
- **Tailwind v4 + shadcn/ui** components themed only through tokens in `app/globals.css`: Studio Light and Studio Dark, following the device setting with a manual switch
- **Recharts** via the shadcn chart pattern, **TanStack Table** for sortable tables, **lucide** icons
- **Drizzle ORM** on **Neon Postgres** (`lib/db/schema.ts`), **zod** validation
- **Playwright** end-to-end tests (desktop + phone)

## Pages and endpoints
| Route | What |
|---|---|
| `/` | Today: needs you, Claude is on it, done, can wait, channel summary |
| `/insights` | KPIs, charts, findings, niche, Shorts and Reels tables |
| `/projects`, `/projects/:id` | Every Short and its script, posting kit and sources |
| `GET /api/insights` | The full analysis as JSON |
| `GET/POST /api/projects` | List or create projects |
| `GET/PATCH /api/projects/:id` | Read or move a project to the next step |
| `GET /api/health` | What's connected (no secrets) |

## It works with nothing set
With no keys it shows the 18 Dec 2026 snapshot and seed projects, read-only. Add these in Vercel → Project → Settings → Environment Variables:

1. **`APP_PASSWORD`**: keeps it private (browser asks for any user name + this password).
2. **`DATABASE_URL`**: Vercel → Storage → create Neon Postgres. Then locally: `npm run db:push && npm run db:seed`.
3. **YouTube** (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`):
   Google Cloud → enable *YouTube Data API v3* and *YouTube Analytics API* → OAuth consent screen (External, then **Publish**, or the token expires in 7 days) → OAuth client ID, type *Desktop app* → on your Mac run `GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… npm run google-token`.
4. **Instagram** (`IG_ACCESS_TOKEN`): Meta for Developers → app with *Instagram API with Instagram Login* → long-lived token with `instagram_business_basic` and `instagram_business_manage_insights` (lasts 60 days).

## Develop
```bash
npm install
npm run dev
npm run typecheck
npx playwright install chromium   # once
npm test
```

## Where to change things
- Colours and radius: `app/globals.css` (`:root` is light, `.dark` is dark)
- How videos are grouped (News, Devotion, Places): `lib/data/classify.ts`
- Niche and trends: `content/plan.json`
- Starting projects: `lib/repo/seed.ts`
