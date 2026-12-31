# RobloxNews

Independent Spanish-first Roblox experience discovery and news portal. Not affiliated with Roblox Corporation.

## Quality checks

GitHub Actions runs dependency installation, TypeScript type-checking, and a production Next.js build on pushes to `main` and pull requests.

## Implemented
- Responsive mobile-first home and individual experience pages.
- Live Roblox experience metadata, player counts, visits and thumbnails through public Roblox endpoints.
- Experience search and personal followed-games list (stored locally in the visitor's browser).
- Official Roblox Developer Forum announcements/releases feed.
- Browser notifications for new official platform-feed items while the site is open in a browser that has granted notification permission.
- Supabase-backed article, source, game update and promo-code storage.
- Admin panel at `/admin`: source registry, source trust/activation, feed ingestion, article moderation, and manual review of game patch notes/codes.
- Unverified sources and manually entered game content are saved as drafts. Only verified/published content is displayed publicly.
- Scheduled ingestion route at `/api/cron/ingest` protected by `CRON_SECRET`.

## Local setup
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. Create a Supabase project and run the full `supabase/schema.sql` in the Supabase SQL Editor.
5. Run `npm run dev`.

## Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only Supabase service role/secret key. Never expose it in browser code or a `NEXT_PUBLIC_` variable.
- `ADMIN_SECRET`: long random password for the `/admin` API.
- `CRON_SECRET`: separate long random value used to authorize the scheduled ingestion route.

Set all four variables in the hosting provider's server environment. Redeploy after changing them.

## Vercel scheduled ingestion
The repository includes `vercel.json` with a daily cron schedule. Vercel sends `Authorization: Bearer $CRON_SECRET` to the route. The admin panel also supports manual ingestion.

## Editorial workflow
- The seeded Roblox DevForum feeds are marked trusted.
- New feeds are added as unverified. Their entries are stored as drafts until an administrator verifies the source.
- Game patch notes and redeemable codes must be entered with an HTTPS source link, then reviewed and published by an administrator.
- Do not invent game codes, patch notes, events or claims.

## Coverage limits
Roblox does not expose a universal public feed for every experience's patch notes, event calendar and codes. The game directory/search uses Roblox's public experience endpoints, but per-game news coverage depends on finding a creator-controlled or otherwise authoritative feed. Browser notifications are not server push: the browser must have the site open and permission granted. Following is currently browser-local, not synced between devices.

## Free deployment with Cloudflare Workers

RobloxNews is a full-stack Next.js application. Do not publish it as a static-only GitHub Pages site: its API routes and server-side features require a runtime.

The repository is prepared for Cloudflare Workers using the OpenNext adapter:
- Worker config: `wrangler.jsonc`
- OpenNext config: `open-next.config.ts`
- Local preview: `npm run preview`
- Deploy from a trusted terminal after Cloudflare login: `npm run deploy`

### Connect GitHub and publish

1. Sign in to Cloudflare with an adult's help where required by the service's age and account rules.
2. Open the Cloudflare dashboard and choose Workers & Pages, then create a Worker from the GitHub repository `alex829jsg-dot/RobloxNews`.
3. Select the `main` branch and configure the build using the OpenNext/Workers instructions. The Worker name is `robloxnews`; if that name is unavailable, choose another unique name.
4. Add the server environment variables in the Cloudflare Worker settings. Use the names in `.env.example`; never commit secret values to GitHub.
5. Deploy, then open the generated `*.workers.dev` address.

Cloudflare's free tier has usage limits; free hosting is not unlimited. Supabase must also be configured separately for persistent news, sources, moderation and admin features. Until its credentials and schema are configured, those database-backed features will not be fully operational.

Official deployment guide: https://opennext.js.org/cloudflare/get-started

## Useful routes
- `/` home and game discovery
- `/following` followed experiences
- `/game/[universeId]` experience details and verified content
- `/admin` administration
- `/api/games` experience search/list
- `/api/news` approved articles or live official RSS fallback
- `/api/cron/ingest` protected scheduled ingestion
