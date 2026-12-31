"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Gamepad2, ArrowUpRight, ExternalLink, RefreshCw, ShieldCheck, Globe2, Sparkles, ChevronRight } from "lucide-react";
import NotificationToggle from "@/components/NotificationToggle";
import type { RobloxGame } from "@/lib/roblox";

type NewsItem = { id: string; title: string; excerpt: string; url: string; date: string | null; source: string; category: string };

export default function HomePage() {
  const [games, setGames] = useState<RobloxGame[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  async function loadGames(term = "") {
    term ? setSearching(true) : setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/games${term ? `?q=${encodeURIComponent(term)}` : ""}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudieron cargar los juegos.");
      setGames(data.games || []);
    } catch (e) { setError(e instanceof Error ? e.message : "Error al consultar Roblox."); setGames([]); }
    finally { setLoading(false); setSearching(false); }
  }

  useEffect(() => {
    loadGames();
    fetch("/api/news").then(r => r.json()).then(d => setNews(d.news || [])).catch(() => setNews([]));
  }, []);

  function submitSearch(e: React.FormEvent) { e.preventDefault(); loadGames(query.trim()); }

  return <main className="portal-shell">
    <header className="portal-header">
      <Link href="/" className="portal-brand"><span className="brand-symbol"><Gamepad2 size={21}/></span><span>ROBLOX<span>NEWS</span></span></Link>
      <nav className="portal-nav"><a className="current" href="#games">Descubrir</a><a href="#news">Noticias</a><Link href="/following">Siguiendo</Link><a href="#about">Fuentes</a><Link href="/admin">Admin</Link></nav>
      <div className="header-right"><span className="live-indicator"><i/> DATOS EN VIVO</span><NotificationToggle/></div>
    </header>

    <section className="portal-hero">
      <div className="hero-content"><div className="eyebrow"><Sparkles size={14}/> EL UNIVERSO ROBLOX, EN UN SOLO LUGAR</div><h1>Descubre. Sigue.<br/><span>Mantente al día.</span></h1><p>Explora experiencias reales de Roblox y consulta novedades procedentes de fuentes oficiales y verificables.</p>
        <form className="game-search" onSubmit={submitSearch}><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar juegos de Roblox…" aria-label="Buscar juegos"/><button type="submit" disabled={searching}>{searching?"Buscando…":"Buscar"}</button></form>
        <div className="hero-trust"><ShieldCheck size={15}/> Información vinculada a sus fuentes originales</div>
      </div>
      <div className="hero-decoration" aria-hidden="true"><div className="deco-ring ring-one"/><div className="deco-ring ring-two"/><div className="deco-cube"><Gamepad2 size={88}/></div><div className="deco-chip chip-one">GAME DISCOVERY</div><div className="deco-chip chip-two"><Globe2 size={13}/> ROBLOX DATA</div></div>
    </section>

    <section className="portal-section" id="games">
      <div className="section-top"><div><div className="eyebrow">EXPLORAR EXPERIENCIAS</div><h2>{query ? `Resultados para “${query}”` : "Juegos populares"}</h2><p>Información básica consultada desde Roblox.</p></div><button className="refresh-button" onClick={()=>loadGames(query.trim())}><RefreshCw size={15}/> Actualizar</button></div>
      {error && <div className="inline-error">{error}</div>}
      {loading ? <div className="loading-state">Consultando experiencias de Roblox…</div> : games.length ? <div className="game-grid">{games.map((game)=><Link href={`/game/${game.id}`} className="game-card" key={game.id}><div className="game-art">{game.imageUrl ? <img src={game.imageUrl} alt={game.name} loading="lazy"/> : <Gamepad2 size={35}/>}<span>EXPERIENCIA</span></div><div className="game-card-body"><h3>{game.name}</h3><p>Por {game.creator}</p><div className="game-card-stats"><span><i/> {game.playing.toLocaleString("es")} jugando</span><span>{game.visits.toLocaleString("es")} visitas</span></div><div className="card-open">Ver ficha <ChevronRight size={15}/></div></div></Link>)}</div> : <div className="empty-state">{query ? "No encontramos resultados. Prueba otro nombre." : "No se pudieron cargar las experiencias. Inténtalo de nuevo."}</div>}
    </section>

    <section className="portal-section news-section" id="news"><div className="section-top"><div><div className="eyebrow">DESDE FUENTES OFICIALES</div><h2>Novedades de Roblox</h2><p>Anuncios y lanzamientos del Developer Forum oficial.</p></div><a className="plain-link" href="https://devforum.roblox.com/c/updates/announcements/36" target="_blank" rel="noreferrer">Abrir DevForum <ExternalLink size={14}/></a></div>
      {news.length ? <div className="news-grid">{news.slice(0,6).map(item=><article className="official-news-card" key={item.id}><span className="news-kind">{item.category}</span><h3>{item.title}</h3><p>{item.excerpt || "Consulta la publicación original para ver los detalles."}</p><div className="news-card-foot"><span>{item.source}</span><a href={item.url} target="_blank" rel="noreferrer">Fuente <ArrowUpRight size={14}/></a></div></article>)}</div> : <div className="news-empty">Las noticias oficiales aparecerán aquí cuando el feed esté disponible. <a href="https://devforum.roblox.com/c/updates/announcements/36" target="_blank" rel="noreferrer">Consultar el foro oficial <ExternalLink size={13}/></a></div>}
    </section>

    <section className="integrity-strip" id="about"><ShieldCheck size={22}/><div><strong>Sin noticias inventadas ni códigos falsos.</strong><p>Mostramos el origen de la información. Los anuncios de cada experiencia se incorporarán cuando exista una fuente pública y verificable.</p></div></section>
    <nav className="mobile-bottom-nav"><Link href="/">Inicio</Link><Link href="/following">Siguiendo</Link><a href="#news">Noticias</a><Link href="/admin">Panel</Link></nav>
    <footer className="portal-footer"><Link href="/" className="portal-brand"><span className="brand-symbol"><Gamepad2 size={18}/></span><span>ROBLOX<span>NEWS</span></span></Link><span>Proyecto independiente · No afiliado a Roblox Corporation.</span><span>© {new Date().getFullYear()} RobloxNews</span><Link href="/admin">Administración</Link></footer>
  </main>;
}
