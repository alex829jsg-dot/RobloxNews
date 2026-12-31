# RobloxNews

RobloxNews is a Spanish-first independent portal for discovering Roblox experiences and following official Roblox platform announcements.

## Current implementation
- Responsive game discovery portal.
- Game metadata queried live from Roblox public games endpoints.
- Search endpoint for Roblox experiences.
- Individual experience pages with live player, visit and favorite metrics where Roblox exposes them.
- Official Roblox Developer Forum RSS announcements/releases feed.
- Source links and explicit editorial note: game-specific codes and patch notes are not invented.
- Next.js 15, TypeScript and lucide-react.

## Run locally
```bash
npm install
npm run dev
```

## Data sources
- Roblox public Games API: `games.roblox.com/v1/games`
- Roblox Developer Forum RSS: `devforum.roblox.com/c/updates/announcements/36.rss` and `/c/updates/releases/14.rss`

Roblox Open Cloud is intended for creator-authorized resources and requires API keys/OAuth for supported endpoints. Do not put creator secrets in the browser. Public platform announcements are not the same as per-experience patch notes.

## Important coverage limitation
There is no universal public feed that provides every experience's patch notes, event calendar, and redeemable codes. Add a game-specific source only after verifying that it is published or controlled by that experience's creator. Unverified community claims should remain unpublished or clearly labeled pending review.
