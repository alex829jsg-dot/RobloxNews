# RobloxNews

A Spanish-first Roblox news aggregator built with Next.js 15, TypeScript and Supabase. The interface is mobile-first and designed to grow into a multi-game news platform.

## Features in this starter

- Responsive news homepage.
- Trusted-source RSS ingestion endpoint.
- Source attribution and links to original posts.
- Duplicate prevention through the unique `source_url` constraint.
- Optional Supabase persistence; a local fallback keeps the homepage renderable before database setup.
- Protected scheduled ingestion endpoint.
- Vercel Cron configuration (every four hours).

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the deployment environment.
4. Set a long random `CRON_SECRET`.
5. Deploy to Vercel and add the same environment variables there.

The service-role key is server-only. Never expose it with a `NEXT_PUBLIC_` prefix.

## Trigger ingestion manually

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://YOUR_DOMAIN/api/cron/ingest
```

## Coverage and editorial policy

Roblox does not provide a single universal public news feed for every experience. This project starts with official Roblox creator-community feeds. Game-specific coverage should be added only after verifying that each feed or account is controlled by the relevant developer/team. Community rumors should go into a moderation queue rather than being auto-published as confirmed facts.

The aggregator stores short excerpts and links to original sources. It does not republish complete articles or copy third-party images. For full-game coverage, add verified sources per game and keep their ownership, reliability, and last-check status in a source registry.

## Next milestones

- Admin dashboard for managing games and verified sources.
- Separate review queue for unverified/community submissions.
- Per-game source registry and polling health.
- Search, filters, tags, and language variants.
- Notifications and analytics after the editorial pipeline is stable.
