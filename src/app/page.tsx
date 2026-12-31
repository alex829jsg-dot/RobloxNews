"use client";

import { useState } from "react";
import { Bell, Check, ChevronRight, CircleUserRound, Copy, Gamepad2, Heart, House, Menu, Search, ShieldCheck } from "lucide-react";

type Tab = "Resumen" | "Notas del parche" | "Códigos activos" | "Historial";
const codes = [
  { code: "WINTER2026", detail: "Canjea ahora por 200 monedas de invierno", expiry: "Expira en 4 días" },
  { code: "ICEPET", detail: "Recompensa especial de temporada", expiry: "Expira en 10 días" }
];
const alerts = [
  { game: "Adopt Me!", title: "¡Actualización v3.8 disponible!", detail: "Festival de Invierno · Nuevas mascotas y minijuegos", time: "hace 5 min", kind: "new", emoji: "🐶" },
  { game: "Adopt Me!", title: "Nuevo código activo: WINTER2026", detail: "Canjea ahora por 200 monedas de invierno", time: "hace 24 min", kind: "code", emoji: "🎁" },
  { game: "Blox Fruits", title: "Mantenimiento programado v21.1", detail: "Los servidores recibirán mantenimiento", time: "hace 2 h", kind: "maintenance", emoji: "⚔️" },
  { game: "Adopt Me!", title: "Notas del parche v3.7.2", detail: "Ajustes y correcciones de la última versión", time: "hace 1 día", kind: "patch", emoji: "🐾" }
];

export default function HomePage() {
  const [tab, setTab] = useState<Tab>("Notas del parche");
  const [following, setFollowing] = useState(true);
  const [prefs, setPrefs] = useState([true, true, true]);
  const [copied, setCopied] = useState("");
  const [mobileSection, setMobileSection] = useState("Alertas");

  async function copyCode(code: string) {
    try { await navigator.clipboard.writeText(code); setCopied(code); window.setTimeout(() => setCopied(""), 1800); }
    catch { setCopied(""); }
  }

  return (
    <main className="reference-app">
      <header className="browser-bar">
        <div className="browser-dots"><i/><i/><i/></div>
        <div className="browser-address"><ShieldCheck size={13}/> roblox-updates.com/game/adopt-me</div>
        <div className="browser-actions"><Search size={16}/><Menu size={17}/></div>
      </header>

      <section className="game-header">
        <div className="game-identity">
          <div className="game-cover" aria-label="Adopt Me game artwork"><span>🏡</span><b>🐶 🐧 🐻</b></div>
          <div className="game-title-wrap"><h1>Adopt Me!</h1><p>4.2M seguidores</p><span className="online"><i/> Activo</span></div>
        </div>
        <button className={following ? "follow-button is-following" : "follow-button"} onClick={() => setFollowing(!following)}>
          <Bell size={15}/>{following ? "Alertas activadas" : "Activar alertas"}
        </button>
      </section>

      <nav className="desktop-tabs" aria-label="Secciones del juego">
        {(["Resumen", "Notas del parche", "Códigos activos", "Historial"] as Tab[]).map(item =>
          <button key={item} className={tab === item ? "selected" : ""} onClick={() => setTab(item)}>{item}</button>
        )}
      </nav>

      <div className="desktop-content">
        <section className="primary-panel">
          {tab === "Notas del parche" && <>
            <div className="panel-title"><h2>Actualización v3.8 — Festival de Invierno</h2><span className="new-label">NUEVO</span></div>
            <div className="patch-group"><h3>Añadido</h3><ul><li>Nuevo minijuego de patinaje sobre hielo en el lago</li><li>4 nuevas mascotas de invierno (Pingüino de escarcha, Oso polar)</li><li>Decoración festiva y accesorios invernales en la tienda</li></ul></div>
            <div className="patch-group"><h3>Ajustes</h3><ul><li>Balance de recompensas de misiones diarias (+15%)</li><li>Optimización de rendimiento en servidores grandes</li></ul></div>
            <div className="patch-group"><h3>Correcciones</h3><ul><li>Solucionado el error de colisión en el puente del pueblo</li><li>Corregido el retraso en la interfaz de comercio</li></ul></div>
          </>}
          {tab === "Resumen" && <><h2>Resumen de Adopt Me!</h2><p className="panel-description">Sigue las novedades, eventos, códigos y cambios publicados para esta experiencia.</p><div className="summary-grid"><div><strong>4.2M</strong><span>Seguidores</span></div><div><strong className="green-text">Activo</strong><span>Estado</span></div><div><strong>v3.8</strong><span>Última versión</span></div></div><h3>Última novedad</h3><p>Festival de Invierno: nuevas mascotas, minijuegos y contenido de temporada.</p></>}
          {tab === "Códigos activos" && <><h2>Códigos activos</h2><p className="panel-description">Códigos compartidos por fuentes verificadas. Comprueba su vigencia antes de canjearlos.</p>{codes.map(c=><div className="large-code" key={c.code}><div><strong>{c.code}</strong><small>{c.detail} · {c.expiry}</small></div><button onClick={()=>copyCode(c.code)} aria-label={"Copiar "+c.code}>{copied===c.code?<Check size={17}/>:<Copy size={17}/>}</button></div>)}</>}
          {tab === "Historial" && <><h2>Historial de actualizaciones</h2><div className="history-item"><b>v3.8 — Festival de Invierno</b><span>Hoy · Actualización</span></div><div className="history-item"><b>v3.7.2 — Ajustes y correcciones</b><span>Hace 1 día · Parche</span></div><div className="history-item"><b>Evento de temporada</b><span>Hace 1 semana · Evento</span></div></>}
        </section>

        <aside className="right-rail">
          <section className="side-panel"><h2>Códigos activos</h2>{codes.map(c=><div className="code-row" key={c.code}><div><strong>{c.code}</strong><small>{c.expiry}</small></div><button onClick={()=>copyCode(c.code)} aria-label={"Copiar "+c.code}>{copied===c.code?<Check size={15}/>:<Copy size={15}/>}</button></div>)}</section>
          <section className="side-panel preferences"><h2>Recibir aviso por</h2>{["Nuevas versiones","Códigos promocionales","Eventos especiales"].map((p,i)=><label key={p}><input type="checkbox" checked={prefs[i]} onChange={e=>setPrefs(old=>old.map((v,j)=>j===i?e.target.checked:v))}/>{p}</label>)}</section>
        </aside>
      </div>

      <section className="mobile-alerts">
        <div className="mobile-heading"><h2>{mobileSection}</h2><Bell size={19}/></div>
        <div className="mobile-alert-list">{alerts.map((a,i)=><article className="mobile-alert-card" key={i}><div className={"alert-game-icon "+a.kind}>{a.emoji}</div><div className="mobile-alert-copy"><div className="alert-topline"><span>{a.game}</span>{i===0?<b className="new-label">NUEVO</b>:<time>{a.time}</time>}</div><h3>{a.title}</h3>{i!==3&&<p>{a.detail}</p>}{i===3&&<time>{a.time}</time>}{i===0&&<time>{a.time}</time>}</div></article>)}</div>
        <nav className="mobile-bottom-nav">
          <button className={mobileSection==="Inicio"?"active":""} onClick={()=>setMobileSection("Inicio")}><House/><span>Inicio</span></button>
          <button className={mobileSection==="Siguiendo"?"active":""} onClick={()=>setMobileSection("Siguiendo")}><Heart/><span>Siguiendo</span></button>
          <button className={mobileSection==="Alertas"?"active":""} onClick={()=>setMobileSection("Alertas")}><Bell/><span>Alertas</span></button>
          <button className={mobileSection==="Perfil"?"active":""} onClick={()=>setMobileSection("Perfil")}><CircleUserRound/><span>Perfil</span></button>
        </nav>
      </section>
      <footer className="desktop-footer"><span>ROBLOX UPDATES</span><span>Información y avisos de experiencias · Fuentes verificadas</span></footer>
    </main>
  );
}
