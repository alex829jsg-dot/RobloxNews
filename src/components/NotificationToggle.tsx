"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";

type Item = { id: string; title: string; excerpt?: string; source?: string; code?: string; reward?: string };

async function collectCurrentIds() {
  const response = await fetch("/api/news", { cache: "no-store" });
  const data = await response.json();
  const ids = (data.news || []).map((item: Item) => item.id).filter(Boolean);
  const followed = JSON.parse(localStorage.getItem("rn-followed-games") || "[]") as number[];
  const content = await Promise.all(followed.slice(0, 30).map(async (id) => {
    try {
      const r = await fetch("/api/games/" + id + "/content", { cache: "no-store" });
      const d = await r.json();
      return [...(d.updates || []), ...(d.codes || [])].map((item: Item) => item.id).filter(Boolean);
    } catch { return []; }
  }));
  return ids.concat(content.flat());
}

export default function NotificationToggle() {
  const [enabled, setEnabled] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (!("Notification" in window)) { setSupported(false); return; }
    setEnabled(localStorage.getItem("rn-notifications") === "on" && Notification.permission === "granted");
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const poll = async () => {
      try {
        const response = await fetch("/api/news", { cache: "no-store" });
        const data = await response.json();
        const items = (data.news || []) as Item[];
        const followed = JSON.parse(localStorage.getItem("rn-followed-games") || "[]") as number[];
        const gameItems = await Promise.all(followed.slice(0, 30).map(async (id) => {
          try {
            const r = await fetch("/api/games/" + id + "/content", { cache: "no-store" });
            const d = await r.json();
            return [...(d.updates || []), ...(d.codes || [])] as Item[];
          } catch { return []; }
        }));
        const all = items.concat(gameItems.flat());
        const seen = new Set<string>(JSON.parse(localStorage.getItem("rn-seen-news") || "[]"));
        const fresh = all.filter((item) => item.id && !seen.has(item.id));
        for (const item of fresh.slice(0, 4)) {
          new Notification(item.title || ("Código nuevo: " + item.code), { body: item.excerpt || item.reward || item.source || "Nueva información verificada de Roblox." });
        }
        localStorage.setItem("rn-seen-news", JSON.stringify(all.map((item) => item.id).filter(Boolean)));
      } catch { /* Notifications are best-effort; the page remains usable offline. */ }
    };
    const timer = window.setInterval(poll, 300000);
    return () => window.clearInterval(timer);
  }, [enabled]);

  async function toggle() {
    if (!supported) return;
    if (enabled) {
      setEnabled(false);
      localStorage.setItem("rn-notifications", "off");
      return;
    }
    const permission = await Notification.requestPermission();
    const active = permission === "granted";
    if (active) {
      try { localStorage.setItem("rn-seen-news", JSON.stringify(await collectCurrentIds())); } catch { /* The next poll will retry. */ }
    }
    setEnabled(active);
    localStorage.setItem("rn-notifications", active ? "on" : "off");
    if (active) new Notification("RobloxNews", { body: "Recibirás avisos de novedades oficiales y contenido verificado de los juegos que sigues." });
  }

  return <button className={enabled ? "bell-button alert-on" : "bell-button"} onClick={toggle} aria-label={supported ? (enabled ? "Desactivar alertas" : "Activar alertas") : "Notificaciones no compatibles"} title={supported ? (enabled ? "Alertas activadas" : "Activar alertas") : "Notificaciones no compatibles"}>{enabled ? <BellRing size={18}/> : <Bell size={18}/>}</button>;
}
