import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  if (!supabase) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });
  const [updates, codes] = await Promise.all([
    supabase.from("game_updates").select("*").order("published_at", { ascending: false }).limit(100),
    supabase.from("game_codes").select("*").order("created_at", { ascending: false }).limit(100)
  ]);
  if (updates.error || codes.error) return NextResponse.json({ error: updates.error?.message || codes.error?.message }, { status: 500 });
  return NextResponse.json({ updates: updates.data, codes: codes.data });
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  if (!supabase) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  const kind = body.kind === "code" ? "code" : "update";
  const universeId = Number(body.universeId);
  const gameName = String(body.gameName || "").trim().slice(0, 100);
  const sourceUrl = String(body.sourceUrl || "").trim();
  let parsed: URL;
  try { parsed = new URL(sourceUrl); } catch { return NextResponse.json({ error: "URL de fuente no válida." }, { status: 400 }); }
  if (parsed.protocol !== "https:" || !Number.isSafeInteger(universeId) || universeId <= 0 || !gameName) return NextResponse.json({ error: "Completa un juego, ID de universo y fuente HTTPS válida." }, { status: 400 });
  if (kind === "code") {
    const code = String(body.code || "").trim().slice(0, 100);
    if (!code) return NextResponse.json({ error: "Escribe el código que aparece en la fuente." }, { status: 400 });
    const { data, error } = await supabase.from("game_codes").insert({ universe_id: universeId, game_name: gameName, code, reward: String(body.reward || "").slice(0, 250), expires_at: body.expiresAt || null, source_url: parsed.toString(), verified: false, status: "draft" }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ item: data, message: "Código guardado como borrador para revisión." }, { status: 201 });
  }
  const title = String(body.title || "").trim().slice(0, 180);
  if (!title) return NextResponse.json({ error: "Escribe el título de la actualización." }, { status: 400 });
  const { data, error } = await supabase.from("game_updates").insert({ universe_id: universeId, game_name: gameName, title, summary: String(body.summary || "").slice(0, 1200), source_url: parsed.toString(), verified: false, status: "draft" }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data, message: "Actualización guardada como borrador para revisión." }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  if (!supabase) return NextResponse.json({ error: "Supabase no está configurado." }, { status: 503 });
  const body = await request.json().catch(() => ({}));
  const table = body.kind === "code" ? "game_codes" : "game_updates";
  if (typeof body.id !== "string" || !["published", "draft", "rejected"].includes(body.status)) return NextResponse.json({ error: "Cambio de estado no válido." }, { status: 400 });
  const { data, error } = await supabase.from(table).update({ status: body.status, verified: body.status === "published" }).eq("id", body.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data });
}
