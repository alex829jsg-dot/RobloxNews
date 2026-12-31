import { NextResponse } from "next/server";
import Parser from "rss-parser";

export const revalidate = 300;
const parser = new Parser({ timeout: 12000, headers: { "User-Agent": "RobloxNews/1.0" } });
const feeds = [
  { name: "Roblox · Anuncios oficiales", url: "https://devforum.roblox.com/c/updates/announcements/36.rss", kind: "Anuncio" },
  { name: "Roblox · Lanzamientos oficiales", url: "https://devforum.roblox.com/c/updates/releases/14.rss", kind: "Actualización" }
];

export async function GET() {
  const results = await Promise.all(feeds.map(async (feed) => {
    try {
      const parsed = await parser.parseURL(feed.url);
      return parsed.items.map((item) => ({
        id: item.guid || item.link || item.title || crypto.randomUUID(),
        title: item.title || "Anuncio de Roblox",
        excerpt: (item.contentSnippet || "").slice(0, 260),
        url: item.link || "https://devforum.roblox.com/c/updates",
        date: item.isoDate || item.pubDate || null,
        source: feed.name,
        category: feed.kind
      }));
    } catch {
      return [];
    }
  }));
  const news = results.flat().sort((a, b) => Date.parse(b.date || "") - Date.parse(a.date || ""));
  return NextResponse.json({ news, sources: feeds.map(({name,url}) => ({name,url})), updatedAt: new Date().toISOString() });
}
