const experiences=[
{name:"Brookhaven RP",id:"4924922222",category:"Social",desc:"Explora una ciudad abierta, crea historias y juega en comunidad.",symbol:"B",shade:"#5b3b91",glow:"#c38cff"},
{name:"Blox Fruits",id:"2753915549",category:"Aventura",desc:"Aventura de exploración, combate y progresión.",symbol:"BF",shade:"#244f70",glow:"#65c9df"},
{name:"Dress To Impress",id:"15101393044",category:"Creatividad",desc:"Crea looks y participa en desafíos de moda.",symbol:"DTI",shade:"#8c3c75",glow:"#ff9bd2"},
{name:"DOORS",id:"6516141723",category:"Aventura",desc:"Explora un hotel misterioso y supera sus desafíos.",symbol:"D",shade:"#6a3c30",glow:"#f0a46e"},
{name:"Murder Mystery 2",id:"142823291",category:"Acción",desc:"Rondas de misterio y deducción entre jugadores.",symbol:"MM2",shade:"#68433d",glow:"#e99b85"},
{name:"Tower of Hell",id:"1962086868",category:"Acción",desc:"Supera recorridos de obstáculos y plataformas.",symbol:"TH",shade:"#72512b",glow:"#f5c36c"},
{name:"Arsenal",id:"286090429",category:"Acción",desc:"Combates rápidos por rondas en distintos mapas.",symbol:"A",shade:"#315b71",glow:"#75d7e9"},
{name:"BedWars",id:"6872265039",category:"Acción",desc:"Estrategia por equipos y defensa de bases.",symbol:"BW",shade:"#315b50",glow:"#8ae0b2"},
{name:"Fisch",id:"16732694052",category:"Aventura",desc:"Explora aguas, descubre lugares y completa colecciones.",symbol:"F",shade:"#245d70",glow:"#6dd9e8"},
{name:"The Strongest Battlegrounds",id:"10449761463",category:"Acción",desc:"Combates de arena y enfrentamientos entre personajes.",symbol:"SB",shade:"#713a3d",glow:"#f18c8f"},
{name:"Blade Ball",id:"13772394625",category:"Acción",desc:"Partidas de reflejos y supervivencia.",symbol:"BB",shade:"#57418a",glow:"#b5a0ff"},
{name:"3008",id:"2768379856",category:"Aventura",desc:"Explora una enorme tienda y coopera para sobrevivir.",symbol:"3008",shade:"#53613b",glow:"#c4d97a"}
];
const grid=document.getElementById("game-grid"),search=document.getElementById("search"),count=document.getElementById("result-count"),empty=document.getElementById("no-results");
let active="Todos",detailsByPlace=new Map();
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const number=n=>Number(n||0).toLocaleString("es-DO");
function render(){
 const q=search.value.trim().toLocaleLowerCase("es");
 const list=experiences.filter(g=>(active==="Todos"||g.category===active)&&(g.name.toLocaleLowerCase("es").includes(q)||g.desc.toLocaleLowerCase("es").includes(q)));
 count.textContent=list.length+" EXPERIENCIAS";empty.hidden=list.length!==0;
 grid.innerHTML=list.map(g=>{const d=detailsByPlace.get(g.id);return '<button class="game-card" type="button" data-place="'+g.id+'" aria-label="Ver información de '+esc(d?.name||g.name)+'"><div class="game-cover" style="--shade:'+g.shade+';--glow:'+g.glow+'">'+(d?.icon?'<img class="game-thumb" src="'+esc(d.icon)+'" alt="" loading="lazy">':'<span class="cover-symbol">'+g.symbol+'</span>')+'<span class="game-category">'+g.category.toUpperCase()+'</span></div><div class="game-info"><h3>'+esc(d?.name||g.name)+'</h3><p>'+esc(d?.description||g.desc)+'</p><div class="game-open">Ver ficha del juego <span>＋</span></div></div></button>'}).join("");
}
async function loadRobloxData(){
 try{
  const ids=experiences.map(g=>g.id).join(",");
  const response=await fetch("https://games.roblox.com/v1/games/multiget-place-details?placeIds="+ids);
  if(!response.ok)throw new Error("Roblox API "+response.status);
  const places=await response.json();
  const valid=(Array.isArray(places)?places:[]).filter(p=>p&&p.universeId);
  const universes=valid.map(p=>p.universeId);
  const [statsRes,thumbRes]=await Promise.all([
   fetch("https://games.roblox.com/v1/games?universeIds="+universes.join(",")),
   fetch("https://thumbnails.roblox.com/v1/games/icons?universeIds="+universes.join("&universeIds=")+"&returnPolicy=PlaceHolder&size=512x512&format=Png&isCircular=false")
  ]);
  const stats=statsRes.ok?(await statsRes.json()).data||[]:[];
  const thumbs=thumbRes.ok?(await thumbRes.json()).data||[]:[];
  const statsMap=new Map(stats.map(x=>[String(x.id),x])),thumbMap=new Map(thumbs.map(x=>[String(x.targetId),x.imageUrl]));
  for(const p of valid){
   const g=experiences.find(x=>x.id===String(p.placeId));if(!g)continue;
   const s=statsMap.get(String(p.universeId));
   detailsByPlace.set(g.id,{name:p.name||g.name,description:p.description||g.desc,universeId:p.universeId,playing:s?.playing,visits:s?.visits,likes:s?.favoritedCount,genre:s?.genre,creator:p.builder,icon:thumbMap.get(String(p.universeId))||null,url:"https://www.roblox.com/games/"+g.id});
  }
  render();
 }catch(error){
  console.warn("No se pudieron cargar los datos de Roblox:",error);
  const note=document.getElementById("catalog-status");if(note)note.textContent="No se pudo conectar con la API de Roblox ahora mismo. Mostramos información básica temporalmente.";
 }
}
const modal=document.getElementById("game-modal");
function openGame(placeId){
 const g=experiences.find(x=>x.id===placeId);if(!g)return;
 const d=detailsByPlace.get(placeId)||{name:g.name,description:g.desc,url:"https://www.roblox.com/games/"+placeId};
 document.getElementById("modal-title").textContent=d.name;
 document.getElementById("modal-description").textContent=d.description||"Descripción no disponible.";
 document.getElementById("modal-category").textContent=g.category.toUpperCase();
 document.getElementById("modal-roblox-link").href=d.url;
 const image=document.getElementById("modal-image");image.src=d.icon||"";image.hidden=!d.icon;image.alt="Imagen de "+d.name;
 const stats=[];if(d.playing!=null)stats.push(["Jugando ahora",number(d.playing)]);if(d.visits!=null)stats.push(["Visitas",number(d.visits)]);if(d.genre)stats.push(["Género",d.genre]);if(d.creator)stats.push(["Creador",d.creator]);
 document.getElementById("modal-stats").innerHTML=stats.map(([k,v])=>'<div><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join("")||'<p class="stats-empty">Estadísticas no disponibles.</p>';
 modal.hidden=false;document.body.classList.add("modal-open");
}
function closeModal(){modal.hidden=true;document.body.classList.remove("modal-open");}
grid.addEventListener("click",e=>{const card=e.target.closest("[data-place]");if(card)openGame(card.dataset.place);});
modal.addEventListener("click",e=>{if(e.target.closest("[data-close-modal]"))closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeModal();});
search.addEventListener("input",render);
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;active=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});
async function loadNews(){
 const container=document.getElementById("news-grid");
 try{
  const res=await fetch("https://devforum.roblox.com/c/updates/announcements/36.json");
  if(!res.ok)throw new Error("DevForum "+res.status);
  const data=await res.json(),topics=(data.topic_list?.topics||[]).slice(0,6);
  if(!topics.length)throw new Error("No hay anuncios");
  container.innerHTML=topics.map(t=>'<a class="news-card" href="https://devforum.roblox.com/t/'+t.slug+'/'+t.id+'" target="_blank" rel="noopener"><span class="news-icon">↗</span><span class="news-kicker">ANUNCIO OFICIAL · '+new Date(t.created_at).toLocaleDateString("es-DO")+'</span><h3>'+esc(t.title)+'</h3><p>'+number(t.reply_count)+' respuestas · '+number(t.views)+' lecturas</p><span class="news-link">Leer anuncio <b>↗</b></span></a>').join("");
 }catch(error){
  console.warn("No se pudieron cargar novedades:",error);
  container.innerHTML='<div class="news-loading">No se pudieron cargar los anuncios automáticamente. Puedes consultar los <a href="https://devforum.roblox.com/c/updates/announcements/36" target="_blank" rel="noopener">anuncios oficiales de Roblox</a>.</div>';
 }
}
render();loadRobloxData();loadNews();
