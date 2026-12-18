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
| `/` | Today: needs you, Claude's turn, ready to build, can wait, posted, channel summary |
| `/insights/youtube`, `/insights/instagram` | Per-platform insights, accounts grouped, with an as-of time |
| `/projects` | The shelf: every Short in one list, with its stage and who it's waiting on. New idea box |
| `/projects/:id` | The storyboard: seven stages on one page, each building on the last |
| `GET /api/insights[/youtube or /instagram]` | The analysis as JSON |
| `GET/POST /api/projects` | List projects, or start a new idea `{ title, idea? }` |
| `GET /api/projects/:id` | One project with its storyboard |
| `PATCH /api/projects/:id` | Fill or edit stages: `{ "storyboard": { "story": {…} } }` (how Claude saves its work) |
| `POST /api/projects/:id` | `{ "action": "approve" \| "pick-angle" \| "reopen" \| "mark-posted" }` |
| `GET /api/projects/:id/prompt` | The "Ask Claude" prompt for the current stage |
| `GET /api/health` | What's connected (no secrets) |

## How a Short moves
Idea → Angles → Research → Story → Scenes → Audio → Final draft. The storyboard schema is in `lib/storyboard.ts`.
Each stage is **Claude's turn** (empty, press *Ask Claude* and paste the prompt in Claude) or **Needs you** (filled, approve it).
Story writes the beats; Scenes and Audio fill each beat; Final draft is one table per beat: line, shot, sound.

## It works with nothing set
With no keys it shows the 18 Dec 2026 snapshot and seed projects, read-only. Add these in Vercel → Project → Settings → Environment Variables:

1. **`APP_PASSWORD`**: keeps it private (browser asks for any user name + this password). **`API_KEY`**: a long random string that lets Claude save stages through the API. With a database but neither set, saving is refused.
2. **`DATABASE_URL`**: Vercel → Storage → create Neon Postgres. Every deploy then applies migrations and, on an empty database, loads the starting projects (`scripts/db-setup.ts`).
3. **YouTube** (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`):
   Google Cloud → enable *YouTube Data API v3* and *YouTube Analytics API* → OAuth consent screen (External, then **Publish**, or the token expires in 7 days) → OAuth client ID, type *Desktop app* → on your Mac run `GOOGLE_CLIENT_ID=… GOOGLE_CLIENT_SECRET=… npm run google-token`.
4. **Instagram** (`IG_ACCESS_TOKEN`): Meta for Developers → app with *Instagram API with Instagram Login* → long-lived token with `instagram_business_basic` and `instagram_business_manage_insights` (lasts 60 days).

## Develop
```bash
npm install
npm run dev
npm run typecheck
npx playwright install chromium   # once
npm test                          # pages, API, access control, accessibility (axe), seed data
npm run test:db                   # saving end to end, on an in-memory Postgres (PGlite)
DATABASE_URL=pglite://memory npm run dev   # work locally with a throwaway database
npm run db:migrate                # apply drizzle/ migrations (needs DATABASE_URL)
```

## Where to change things
- Colours and radius: `app/globals.css` (`:root` is light, `.dark` is dark)
- How videos are grouped (News, Devotion, Places): `lib/data/classify.ts`
- Niche and trends: `content/plan.json`
- Starting projects: `lib/repo/seed.ts`
