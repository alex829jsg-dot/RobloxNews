import { NextResponse } from "next/server";
import { FEATURED_UNIVERSES, normalizeRobloxGame } from "@/lib/roblox";

export const revalidate = 300;

async function addThumbnails(games: ReturnType<typeof normalizeRobloxGame>[]) {
  if (!games.length) return games;
  try {
    const url = new URL("https://thumbnails.roblox.com/v1/games/icons");
    url.searchParams.set("universeIds", games.map((game) => game.id).join(","));
    url.searchParams.set("size", "150x150");
    url.searchParams.set("format", "Png");
    url.searchParams.set("isCircular", "false");
    const response = await fetch(url, { next: { revalidate: 900 } });
    if (!response.ok) return games;
    const json = await response.json();
    const images = new Map<number, string>((json.data || []).filter((item: any) => item.state === "Completed" && item.imageUrl).map((item: any) => [Number(item.targetId), String(item.imageUrl)]));
    return games.map((game) => ({ ...game, imageUrl: images.get(game.id) || game.imageUrl }));
  } catch { return games; }
}

async function getDetails(ids: number[]) {
  const response = await fetch(`https://games.roblox.com/v1/games?universeIds=${ids.join(",")}`, {
    next: { revalidate: 300 },
    headers: { "User-Agent": "RobloxNews/1.0" }
  });
  if (!response.ok) throw new Error(`Roblox games API returned ${response.status}`);
  const json = await response.json();
  const games = Array.isArray(json.data) ? json.data.map(normalizeRobloxGame) : [];
  return addThumbnails(games);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();
  try {
    const idsParam = searchParams.get("ids");
    if (idsParam) {
      const ids = idsParam.split(",").map(Number).filter((id) => Number.isSafeInteger(id) && id > 0).slice(0, 50);
      if (!ids.length) return NextResponse.json({ games: [], source: "Roblox" });
      return NextResponse.json({ games: await getDetails(ids), source: "Roblox" });
    }
    if (query) {
      const url = new URL("https://games.roblox.com/v1/games/search");
      url.searchParams.set("keyword", query.slice(0, 80));
      url.searchParams.set("limit", "24");
      url.searchParams.set("sortOrder", "Desc");
      const response = await fetch(url, { next: { revalidate: 120 }, headers: { "User-Agent": "RobloxNews/1.0" } });
      if (!response.ok) return NextResponse.json({ games: [], source: "Roblox", error: "La búsqueda de Roblox no está disponible ahora." }, { status: 502 });
      const json = await response.json();
      const rows = Array.isArray(json.games) ? json.games : Array.isArray(json.data) ? json.data : [];
      const games = rows.map(normalizeRobloxGame).filter((game: {id:number}) => game.id);
      return NextResponse.json({ games: await addThumbnails(games), source: "Roblox" });
    }
    const games = await getDetails(FEATURED_UNIVERSES.map((game) => game.id));
    return NextResponse.json({ games, source: "Roblox" });
  } catch (error) {
    return NextResponse.json({ games: [], source: "Roblox", error: error instanceof Error ? error.message : "No se pudieron cargar las experiencias." }, { status: 502 });
  }
}
