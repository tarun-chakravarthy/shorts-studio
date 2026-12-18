# Shorts studio · Insights

Channel insights for **Mr_Teee** (YouTube `@mr_tcd` + Instagram `mr_teee_insta`), straight from your own accounts. No vidIQ credits.

It works straight away with a snapshot from 18 Dec 2026, and switches to **live** data (refreshed hourly) once the keys below are set in Vercel → Project → Settings → Environment Variables.

## 1. Keep it private
Set `APP_PASSWORD`. The browser asks for a user name (anything) and this password.

## 2. YouTube (free, one-time, ~10 min)
1. Google Cloud Console → new project → enable **YouTube Data API v3** and **YouTube Analytics API**.
2. OAuth consent screen → External → add yourself as a test user, then **Publish app** (in "Testing" mode Google expires the refresh token after 7 days).
3. Credentials → Create OAuth client ID → **Desktop app**. Copy the client ID and secret.
4. On your Mac: `GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... npm run google-token`, sign in with the account that owns the channel, copy the `GOOGLE_REFRESH_TOKEN` it prints.
5. Put all three in Vercel and redeploy.

## 3. Instagram (free)
1. Meta for Developers → create an app → add **Instagram API with Instagram Login**.
2. Add your account `mr_teee_insta` as a tester, generate a token with `instagram_business_basic` and `instagram_business_manage_insights`.
3. Exchange it for a **long-lived** token (60 days) and set `IG_ACCESS_TOKEN`. Refresh it before it expires.

## Editing the plan
`content/plan.json` holds the niche, next-video ideas and trends. Claude updates it; the numbers on the page are calculated live.
`lib/classify.ts` decides which videos count as News, Devotion or Places.

## Run locally
```
npm install
npm run dev
```
