import type { NewsSource } from "@/lib/types";

// Start with authoritative platform-wide feeds. Add game-specific feeds only
// after verifying that they are controlled by the game's creator/team.
export const NEWS_SOURCES: NewsSource[] = [
  {
    name: "Roblox DevForum · Announcements",
    feedUrl: "https://devforum.roblox.com/c/updates/announcements/36.rss",
    category: "announcement",
    gameName: "Roblox",
    gameSlug: "roblox",
    trusted: true
  },
  {
    name: "Roblox DevForum · Releases",
    feedUrl: "https://devforum.roblox.com/c/updates/releases/14.rss",
    category: "update",
    gameName: "Roblox",
    gameSlug: "roblox",
    trusted: true
  }
];
