"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Gamepad2, Heart, Users, Eye, Bell, CheckCircle2, Heart } from "lucide-react";
import type { RobloxGame } from "@/lib/roblox";

export default function GamePage({ params }: { params: Promise<{ universeId: string }> }) {
  const { universeId } = use(params);
  const [game, setGame] = useState<RobloxGame | null>(null);
  const [error, setError] = useState("");
  const [followed, setFollowed] = useState(false);
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("rn-followed-games") || "[]") as number[];
    setFollowed(saved.includes(Number(universeId)));
  }, [universeId]);
  function toggleFollow() {
    const saved = JSON.parse(localStorage.getItem("rn-followed-games") || "[]") as number[];
    const next = followed ? saved.filter((id) => id !== Number(universeId)) : [...new Set([...saved, Number(universeId)])];
    localStorage.setItem("rn-followed-games", JSON.stringify(next));
    setFollowed(!followed);
  }
  useEffect(() => {
    fetch(`/api/games/${universeId}`).then(async (r) => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "No se pudo cargar el juego.");
      setGame(data.game);
    }).catch((e) => setError(e.message));
  }, [universeId]);

  return <main className="detail-shell">
    <header className="detail-top"><Link href="/" className="back-link"><ArrowLeft size={18}/> RobloxNews</Link><span>FICHA DE EXPERIENCIA</span></header>
    {error ? <div className="empty-state">{error}</div> : !game ? <div className="empty-state">Cargando información oficial de Roblox…</div> : <>
      <section className="detail-hero">
        <div className="detail-icon">{game.imageUrl ? <img src={game.imageUrl} alt={game.name}/> : <Gamepad2 size={48}/>}</div>
        <div className="detail-copy"><span className="eyebrow">EXPERIENCIA DE ROBLOX</span><h1>{game.name}</h1><p>Creado por {game.creator}</p><div className="detail-actions"><a className="primary-button" href={game.url} target="_blank" rel="noreferrer">Abrir en Roblox <ExternalLink size={15}/></a><button className={followed ? "follow-button followed" : "follow-button"} onClick={toggleFollow}><Heart size={15} fill={followed ? "currentColor" : "none"}/>{followed ? "Siguiendo" : "Seguir juego"}</button></div></div>
      </section>
      <section className="detail-stats">
        <div><Users/><strong>{game.playing.toLocaleString("es")}</strong><span>Jugando ahora</span></div>
        <div><Eye/><strong>{game.visits.toLocaleString("es")}</strong><span>Visitas</span></div>
        <div><Heart/><strong>{game.favoritedCount.toLocaleString("es")}</strong><span>Favoritos</span></div>
      </section>
      <section className="detail-section"><div className="eyebrow">INFORMACIÓN</div><h2>Sobre esta experiencia</h2><p>{game.description || "Roblox no ha proporcionado una descripción pública para esta experiencia."}</p><p className="source-note"><CheckCircle2 size={15}/> Datos consultados desde la API pública de Roblox.</p></section>
      <section className="detail-section notice-section"><Bell/><div><h2>Actualizaciones y códigos</h2><p>Esta ficha no muestra códigos ni parches inventados. Añadiremos información específica cuando encontremos una fuente pública y verificable del creador del juego.</p></div></section>
    </>}
  </main>;
}
