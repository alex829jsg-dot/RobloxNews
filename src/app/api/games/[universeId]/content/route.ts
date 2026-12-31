import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const revalidate = 120;

export async function GET(_request: Request, context: { params: Promise<{ universeId: string }> }) {
  const { universeId } = await context.params;
  if (!/^\d{1,20}$/.test(universeId)) return NextResponse.json({ error: "ID no válido." }, { status: 400 });
  if (!supabase) return NextResponse.json({ updates: [], codes: [], configured: false });
  const [updates, codes] = await Promise.all([
    supabase.from("game_updates").select("id,game_name,title,summary,source_url,published_at").eq("universe_id", Number(universeId)).eq("status", "published").eq("verified", true).order("published_at", { ascending: false }).limit(20),
    supabase.from("game_codes").select("id,game_name,code,reward,expires_at,source_url").eq("universe_id", Number(universeId)).eq("status", "published").eq("verified", true).order("created_at", { ascending: false }).limit(30)
  ]);
  if (updates.error || codes.error) return NextResponse.json({ error: "No se pudo consultar el contenido del juego." }, { status: 503 });
  return NextResponse.json({ updates: updates.data, codes: codes.data, configured: true });
}
