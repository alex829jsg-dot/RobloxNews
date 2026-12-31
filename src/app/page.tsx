import { ArrowUpRight, Bell, Blocks, CalendarDays, CheckCircle2, ChevronRight, Gamepad2, Globe2, Search, Sparkles, Zap } from "lucide-react";
import { getArticles } from "@/lib/news";

const categoryLabels = {
  update: "Actualización",
  event: "Evento",
  announcement: "Anuncio",
  community: "Comunidad"
};

export default async function HomePage() {
  const articles = await getArticles();
  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark"><Blocks size={21} strokeWidth={2.5} /></span>
          <span>ROBLOX<span className="brand-accent">NEWS</span></span>
        </a>
        <nav className="desktop-nav">
          <a className="active" href="#latest">Noticias</a>
          <a href="#games">Juegos</a>
          <a href="#sources">Fuentes</a>
        </nav>
        <div className="top-actions">
          <button className="icon-button" aria-label="Buscar"><Search size={18} /></button>
          <button className="subscribe-button"><Bell size={15} /> Seguir novedades</button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-glow glow-one" />
        <div className="hero-glow glow-two" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> EL UNIVERSO ROBLOX, AL DÍA</div>
          <h1>Todo lo que pasa<br />en <span>Roblox.</span></h1>
          <p>Actualizaciones, eventos y noticias de tus experiencias favoritas. En un solo lugar, sin perderte nada.</p>
          <div className="hero-buttons">
            <a className="primary-button" href="#latest">Explorar noticias <ArrowUpRight size={17} /></a>
            <a className="secondary-button" href="#games">Descubrir juegos</a>
          </div>
          <div className="hero-note"><CheckCircle2 size={14} /> Fuentes verificadas · Resúmenes claros</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-a" /><div className="orbit orbit-b" />
          <div className="cube cube-back"><Blocks size={54} /></div>
          <div className="cube cube-main"><Gamepad2 size={82} strokeWidth={1.5} /></div>
          <div className="floating-tag tag-top"><Zap size={13} /> LIVE UPDATES</div>
          <div className="floating-tag tag-bottom"><Sparkles size={14} /> GAME RADAR</div>
        </div>
      </section>

      <section className="stats-row" aria-label="Características">
        <div><span className="stat-icon purple"><Zap size={17} /></span><span><strong>En seguimiento</strong><small>Noticias y novedades</small></span></div>
        <div><span className="stat-icon blue"><Globe2 size={17} /></span><span><strong>Comunidad global</strong><small>Experiencias de todo Roblox</small></span></div>
        <div><span className="stat-icon green"><CheckCircle2 size={17} /></span><span><strong>Fuentes verificadas</strong><small>Con enlaces al origen</small></span></div>
      </section>

      <section className="content-section" id="latest">
        <div className="section-heading">
          <div><div className="section-kicker">LO ÚLTIMO</div><h2>Noticias recientes</h2><p>Lo más nuevo del universo Roblox.</p></div>
          <a className="text-link" href="#sources">Cómo verificamos <ChevronRight size={16} /></a>
        </div>
        <div className="news-layout">
          <div className="news-list">
            {articles.map((article) => (
              <article className="news-card" key={article.id}>
                <div className="news-thumb"><Blocks size={27} /><span>{article.gameName}</span></div>
                <div className="news-body">
                  <div className="news-meta"><span className="category-pill">{categoryLabels[article.category]}</span>{article.verified && <span className="verified"><CheckCircle2 size={12} /> Verificado</span>}<time>{new Date(article.publishedAt).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })}</time></div>
                  <h3>{article.title}</h3>
                  <p>{article.excerpt || "Consulta la fuente original para conocer todos los detalles."}</p>
                  <a className="source-link" href={article.sourceUrl} target="_blank" rel="noreferrer">Leer fuente original <ArrowUpRight size={14} /></a>
                </div>
              </article>
            ))}
          </div>
          <aside className="side-column">
            <div className="side-card featured-side">
              <div className="side-icon"><CalendarDays size={20} /></div>
              <div className="section-kicker">NO TE LO PIERDAS</div>
              <h3>Eventos y<br />actualizaciones</h3>
              <p>Estamos preparando el radar para seguir eventos y lanzamientos de experiencias.</p>
              <a href="#sources">Ver cómo funciona <ArrowUpRight size={14} /></a>
            </div>
            <div className="side-card sources-card" id="sources">
              <div className="side-card-title"><span><CheckCircle2 size={16} /></span> Nuestro compromiso</div>
              <p>Priorizamos anuncios oficiales y fuentes controladas por los creadores. Los rumores no se publican como hechos.</p>
              <div className="source-status"><span className="status-dot" /> Fuentes oficiales configuradas</div>
            </div>
          </aside>
        </div>
      </section>

      <section className="games-strip" id="games">
        <div><div className="section-kicker">EXPLORA</div><h2>Un mundo de experiencias.</h2><p>La cobertura crecerá con fuentes verificadas de cada juego.</p></div>
        <div className="game-tiles"><div className="game-tile"><Gamepad2 size={23} /><span>Experiencias</span></div><div className="game-tile"><Zap size={23} /><span>Updates</span></div><div className="game-tile"><CalendarDays size={23} /><span>Eventos</span></div></div>
      </section>

      <footer className="footer"><a className="brand" href="/"><span className="brand-mark"><Blocks size={17} /></span><span>ROBLOX<span className="brand-accent">NEWS</span></span></a><span>Proyecto independiente de noticias. No está afiliado a Roblox Corporation.</span><span>© {new Date().getFullYear()} RobloxNews</span></footer>
    </main>
  );
}
