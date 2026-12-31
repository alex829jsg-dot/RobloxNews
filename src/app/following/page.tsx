"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {ArrowLeft,Gamepad2,Trash2} from "lucide-react";
import type {RobloxGame} from "@/lib/roblox";
export default function FollowingPage(){
 const [games,setGames]=useState<RobloxGame[]>([]);const [loading,setLoading]=useState(true);
 useEffect(()=>{const ids=JSON.parse(localStorage.getItem("rn-followed-games")||"[]") as number[];if(!ids.length){setLoading(false);return;}fetch("/api/games?ids="+ids.join(",")).then(r=>r.json()).then(d=>setGames(d.games||[])).catch(()=>setGames([])).finally(()=>setLoading(false));},[]);
 function remove(id:number){const ids=JSON.parse(localStorage.getItem("rn-followed-games")||"[]") as number[];localStorage.setItem("rn-followed-games",JSON.stringify(ids.filter(x=>x!==id)));setGames(g=>g.filter(x=>x.id!==id));}
 return <main className="portal-shell"><header className="portal-header"><Link href="/" className="back-link"><ArrowLeft size={17}/> RobloxNews</Link><span className="eyebrow">JUEGOS QUE SIGUES</span></header><section className="portal-section"><div className="eyebrow">TU LISTA PERSONAL</div><h1 className="following-title">Siguiendo</h1><p className="following-subtitle">Tus experiencias favoritas en un solo lugar.</p>{loading?<div className="loading-state">Cargando lista…</div>:games.length?<div className="game-grid">{games.map(g=><article className="game-card" key={g.id}><Link href={"/game/"+g.id}><div className="game-art">{g.imageUrl?<img src={g.imageUrl} alt={g.name}/>:<Gamepad2 size={32}/>}</div><div className="game-card-body"><h3>{g.name}</h3><p>{g.playing.toLocaleString("es")} jugando ahora</p></div></Link><button className="unfollow-button" onClick={()=>remove(g.id)}><Trash2 size={13}/> Dejar de seguir</button></article>)}</div>:<div className="empty-state">Todavía no sigues juegos. <Link href="/">Explorar experiencias</Link></div>}</section></main>;
}
