"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Gamepad2, Heart, Users, Eye, Bell, CheckCircle2, Copy } from "lucide-react";
import type { RobloxGame } from "@/lib/roblox";

export default function GamePage({ params }: { params: Promise<{ universeId: string }> }) {
  const { universeId } = use(params);
  const [game, setGame] = useState<RobloxGame | null>(null);
  const [error, setError] = useState("");
  const [followed, setFollowed] = useState(false);
  const [updates, setUpdates] = useState<Array<{id:string;title:string;summary:string;source_url:string;published_at:string}>>([]);
  const [codes, setCodes] = useState<Array<{id:string;code:string;reward:string;expires_at:string|null;source_url:string}>>([]);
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
      <section className="detail-section"><div className="eyebrow">INFORMACIÓN VERIFICADA</div><h2>Notas de actualización</h2>{updates.length ? <div className="game-content-list">{updates.map(item=><article className="game-content-card" key={item.id}><h3>{item.title}</h3><p>{item.summary}</p><small>{new Date(item.published_at).toLocaleDateString("es")}</small><a href={item.source_url} target="_blank" rel="noreferrer">Fuente original <ExternalLink size={12}/></a></article>)}</div> : <p>Aún no hay notas de parche verificadas para esta experiencia.</p>}</section>
      <section className="detail-section"><div className="eyebrow">CÓDIGOS PROMOCIONALES</div><h2>Códigos activos</h2>{codes.length ? <div className="game-content-list">{codes.map(item=><article className="game-code-card" key={item.id}><div><strong>{item.code}</strong><p>{item.reward || "Recompensa no especificada"}</p>{item.expires_at&&<small>Expira: {new Date(item.expires_at).toLocaleDateString("es")}</small>}</div><button onClick={()=>navigator.clipboard.writeText(item.code)}><Copy size={14}/> Copiar</button><a href={item.source_url} target="_blank" rel="noreferrer">Fuente</a></article>)}</div> : <p>No hay códigos verificados disponibles actualmente. No publicamos códigos sin confirmar su origen.</p>}</section>
    </>}
  </main>;
}
