import Parser from "rss-parser";
import { supabase } from "@/lib/supabase";
import type { Article } from "@/lib/types";

const parser = new Parser({ timeout: 12000, headers: { "User-Agent": "RobloxNews/1.0 (+news aggregator)" } });

export async function getArticles(): Promise<Article[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from("articles")
    .select("id,title,excerpt,source_name,source_url,published_at,category,game_name,game_slug,image_url,verified")
    .eq("status", "published").eq("verified", true).order("published_at", { ascending: false }).limit(60);
  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id, title: row.title, excerpt: row.excerpt ?? "", sourceName: row.source_name,
    sourceUrl: row.source_url, publishedAt: row.published_at, category: row.category,
    gameName: row.game_name, gameSlug: row.game_slug, imageUrl: row.image_url ?? undefined,
    verified: row.verified
  }));
}

export async function ingestTrustedFeeds() {
  if (!supabase) throw new Error("Supabase no está configurado. Añade NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.");
  const { NEWS_SOURCES } = await import("@/lib/sources");
  const { data: storedSources, error: sourceError } = await supabase.from("news_sources")
    .select("name,feed_url,category,game_name,game_slug,trusted,active").eq("active", true);
  if (sourceError) throw new Error("No se pudo leer news_sources. Ejecuta supabase/schema.sql: " + sourceError.message);
  const sources = storedSources?.length ? storedSources.map((row) => ({
    name: row.name, feedUrl: row.feed_url, category: row.category, gameName: row.game_name,
    gameSlug: row.game_slug, trusted: row.trusted
  })) : NEWS_SOURCES;
  let inserted = 0;
  const errors: string[] = [];
  for (const source of sources) {
    try {
      const feed = await parser.parseURL(source.feedUrl);
      for (const item of feed.items.slice(0, 30)) {
        const sourceUrl = item.link;
        const title = item.title?.trim();
        if (!sourceUrl || !title) continue;
        const excerpt = (item.contentSnippet || item.content || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 420);
        const rawDate = item.isoDate || item.pubDate || new Date().toISOString();
        const parsedDate = new Date(rawDate);
        const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedDate.toISOString();
        const { data, error } = await supabase.from("articles").upsert({
          title, excerpt, source_name: source.name, source_url: sourceUrl, published_at: publishedAt,
          category: source.category, game_name: source.gameName, game_slug: source.gameSlug,
          verified: Boolean(source.trusted), status: source.trusted ? "published" : "draft"
        }, { onConflict: "source_url", ignoreDuplicates: true }).select("id");
        if (error) errors.push(error.message);
        else if (data?.length) inserted++;
      }
    } catch (error) {
      errors.push(source.name + ": " + (error instanceof Error ? error.message : "error desconocido"));
    }
  }
  return { inserted, errors, sourcesChecked: sources.length };
}
