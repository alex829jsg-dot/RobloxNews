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
    return NextResponse.json({ game: normalizeRobloxGame(raw), source: "Roblox" });
  } catch {
    return NextResponse.json({ error: "No se pudo conectar con Roblox." }, { status: 502 });
  }
}
