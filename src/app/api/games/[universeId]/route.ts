import { NextResponse } from "next/server";
import { normalizeRobloxGame } from "@/lib/roblox";

export const revalidate = 300;

export async function GET(_request: Request, context: { params: Promise<{ universeId: string }> }) {
  const { universeId } = await context.params;
  if (!/^\d{1,20}$/.test(universeId)) return NextResponse.json({ error: "ID de experiencia no válido." }, { status: 400 });
  try {
    const response = await fetch(`https://games.roblox.com/v1/games?universeIds=${universeId}`, { next: { revalidate: 300 } });
    if (!response.ok) return NextResponse.json({ error: "Roblox no pudo devolver esta experiencia." }, { status: 502 });
    const json = await response.json();
    const raw = json.data?.[0];
    if (!raw) return NextResponse.json({ error: "No se encontró la experiencia." }, { status: 404 });
    const game = normalizeRobloxGame(raw);
    try {
      const imageUrl = new URL("https://thumbnails.roblox.com/v1/games/icons");
      imageUrl.searchParams.set("universeIds", universeId);
      imageUrl.searchParams.set("size", "420x420");
      imageUrl.searchParams.set("format", "Png");
      imageUrl.searchParams.set("isCircular", "false");
      const imageResponse = await fetch(imageUrl, { next: { revalidate: 900 } });
      const imageJson = imageResponse.ok ? await imageResponse.json() : null;
      game.imageUrl = imageJson?.data?.[0]?.imageUrl || game.imageUrl;
    } catch { /* Thumbnail is optional; retain metadata. */ }
    return NextResponse.json({ game, source: "Roblox" });
  } catch {
    return NextResponse.json({ error: "No se pudo conectar con Roblox." }, { status: 502 });
  }
}
