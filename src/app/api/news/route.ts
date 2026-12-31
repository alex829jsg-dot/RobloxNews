import { NextResponse } from "next/server";
import Parser from "rss-parser";
import { getArticles } from "@/lib/news";
import { supabase } from "@/lib/supabase";

export const revalidate = 180;
const parser = new Parser({ timeout: 12000, headers: { "User-Agent": "RobloxNews/1.0" } });
const feeds = [
  { name: "Roblox · Anuncios oficiales", url: "https://devforum.roblox.com/c/updates/announcements/36.rss", kind: "Anuncio" },
  { name: "Roblox · Lanzamientos oficiales", url: "https://devforum.roblox.com/c/updates/releases/14.rss", kind: "Actualización" }
];

export async function GET() {
  if (supabase) {
    const articles = await getArticles();
    return NextResponse.json({ news: articles.map((item) => ({ id: item.id, title: item.title, excerpt: item.excerpt, url: item.sourceUrl, date: item.publishedAt, source: item.sourceName, category: item.category, gameName: item.gameName, verified: item.verified })), updatedAt: new Date().toISOString(), mode: "database" });
  }
  const results = await Promise.all(feeds.map(async (feed) => {
    try {
      const parsed = await parser.parseURL(feed.url);
      return parsed.items.map((item) => ({ id: item.guid || item.link || item.title || "", title: item.title || "Anuncio de Roblox", excerpt: (item.contentSnippet || "").slice(0, 260), url: item.link || feed.url, date: item.isoDate || item.pubDate || null, source: feed.name, category: feed.kind, gameName: "Roblox", verified: true }));
    } catch { return []; }
  }));
  const news = results.flat().sort((a,b)=>Date.parse(b.date||"")-Date.parse(a.date||""));
  return NextResponse.json({ news, sources: feeds.map(({name,url})=>({name,url})), updatedAt: new Date().toISOString(), mode: "live-rss" });
}
