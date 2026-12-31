"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing } from "lucide-react";

type Item = { id: string; title: string; excerpt?: string; source?: string };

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
        if (!response.ok) return;
        const data = await response.json();
        const items = (data.news || []) as Item[];
        const seen = new Set<string>(JSON.parse(localStorage.getItem("rn-seen-news") || "[]"));
        const fresh = items.filter((item) => item.id && !seen.has(item.id));
        for (const item of fresh.slice(0, 3)) {
          new Notification(item.title, { body: item.excerpt || item.source || "Nueva noticia oficial de Roblox." });
        }
        localStorage.setItem("rn-seen-news", JSON.stringify(items.map((item) => item.id).filter(Boolean)));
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
      try { const response = await fetch("/api/news", { cache: "no-store" }); const data = await response.json(); localStorage.setItem("rn-seen-news", JSON.stringify((data.news || []).map((item: Item) => item.id).filter(Boolean))); } catch { /* The next poll will retry. */ }
    }
    setEnabled(active);
    localStorage.setItem("rn-notifications", active ? "on" : "off");
    if (active) new Notification("RobloxNews", { body: "Recibirás avisos cuando detectemos nuevas noticias oficiales." });
  }

  return <button className={enabled ? "bell-button alert-on" : "bell-button"} onClick={toggle} aria-label={supported ? (enabled ? "Desactivar alertas" : "Activar alertas") : "Notificaciones no compatibles"} title={supported ? (enabled ? "Alertas activadas" : "Activar alertas") : "Notificaciones no compatibles"}><>{enabled ? <BellRing size={18}/> : <Bell size={18}/>}</></button>;
}
