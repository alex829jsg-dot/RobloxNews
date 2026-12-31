const fallbackGames=[
 ["Brookhaven RP","4924922222","Social","Explora una ciudad abierta y crea historias."],
 ["Blox Fruits","2753915549","Aventura","Aventura de exploración y progresión."],
 ["Dress To Impress","15101393044","Creatividad","Crea looks y participa en desafíos de moda."],
 ["DOORS","6516141723","Aventura","Explora un hotel misterioso."],
 ["Murder Mystery 2","142823291","Acción","Rondas de misterio y deducción."],
 ["Tower of Hell","1962086868","Acción","Supera recorridos de obstáculos."],
 ["Arsenal","286090429","Acción","Combates rápidos por rondas."],
 ["BedWars","6872265039","Acción","Estrategia por equipos."],
 ["Fisch","16732694052","Aventura","Explora aguas y descubre lugares."],
 ["The Strongest Battlegrounds","10449761463","Acción","Combates de arena."],
 ["Blade Ball","13772394625","Acción","Partidas de reflejos y supervivencia."],
 ["3008","2768379856","Aventura","Explora una enorme tienda."]
].map(([name,placeId,category,description])=>({name,placeId,category,description,url:"https://www.roblox.com/games/"+placeId}));

const grid=document.getElementById("game-grid");
const search=document.getElementById("search");
const count=document.getElementById("result-count");
const empty=document.getElementById("no-results");
const status=document.getElementById("catalog-status");
const modal=document.getElementById("game-modal");
let games=[...fallbackGames],active="Todos";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const number=n=>Number(n||0).toLocaleString("es-DO");

function render(){
 const q=search.value.trim().toLocaleLowerCase("es");
 const list=games.filter(g=>(active==="Todos"||g.category===active)&&((g.name||"").toLocaleLowerCase("es").includes(q)||(g.description||"").toLocaleLowerCase("es").includes(q)));
 count.textContent=list.length+" EXPERIENCIAS";
 empty.hidden=list.length!==0;
 grid.innerHTML=list.map(g=>{
  const image=g.thumbnail||g.icon;
  return '<button class="game-card" type="button" data-place="'+esc(g.placeId)+'" aria-label="Ver información de '+esc(g.name)+'"><div class="game-cover">'+(image?'<img class="game-thumb" src="'+esc(image)+'" alt="Miniatura de '+esc(g.name)+'" loading="lazy" referrerpolicy="no-referrer">':'<span class="cover-symbol">ROBLOX</span>')+'<span class="game-category">'+esc(g.category.toUpperCase())+'</span></div><div class="game-info"><h3>'+esc(g.name)+'</h3><p>'+esc(g.description||"Descripción no disponible.")+'</p><div class="game-open">Ver ficha del juego <span>＋</span></div></div></button>';
 }).join("");
}
function openGame(placeId){
 const g=games.find(x=>String(x.placeId)===String(placeId));if(!g)return;
 document.getElementById("modal-title").textContent=g.name;
 document.getElementById("modal-description").textContent=g.description||"Descripción no disponible.";
 document.getElementById("modal-category").textContent=(g.category||"Roblox").toUpperCase();
 document.getElementById("modal-roblox-link").href=g.url||"https://www.roblox.com/games/"+placeId;
 const image=document.getElementById("modal-image"),src=g.thumbnail||g.icon;
 image.hidden=!src;if(src)image.src=src;image.alt="Imagen de "+g.name;
 const stats=[];
 if(g.playing!=null)stats.push(["Jugando ahora",number(g.playing)]);
 if(g.visits!=null)stats.push(["Visitas",number(g.visits)]);
 if(g.genre)stats.push(["Género",g.genre]);
 if(g.creator)stats.push(["Creador",g.creator]);
 document.getElementById("modal-stats").innerHTML=stats.map(([k,v])=>'<div><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join("")||'<p class="stats-empty">Estadísticas no disponibles.</p>';
 modal.hidden=false;document.body.classList.add("modal-open");
}
function closeModal(){modal.hidden=true;document.body.classList.remove("modal-open");}
grid.addEventListener("click",e=>{const card=e.target.closest("[data-place]");if(card)openGame(card.dataset.place);});
modal.addEventListener("click",e=>{if(e.target.closest("[data-close-modal]"))closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeModal();});
search.addEventListener("input",render);
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;active=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});

async function loadCatalog(){
 try{
  const response=await fetch("./data/catalog.json",{cache:"no-store"});
  if(!response.ok)throw new Error("Todavía no se ha publicado la primera actualización de datos.");
  const payload=await response.json();
  if(!Array.isArray(payload.games)||!payload.games.length)throw new Error("El catálogo está vacío.");
  games=payload.games.map(g=>({...g,placeId:String(g.placeId),url:g.url||"https://www.roblox.com/games/"+g.placeId}));
  render();
  const withImages=games.filter(g=>g.thumbnail||g.icon).length;
  status.textContent="Catálogo actualizado: "+withImages+" de "+games.length+" experiencias con imágenes oficiales de Roblox. Datos: "+new Date(payload.updatedAt).toLocaleString("es-DO")+".";
 }catch(error){
  console.error("No se pudo leer el catálogo publicado:",error);
  status.textContent="Estamos preparando la primera sincronización automática del catálogo. La página ya está lista; vuelve a cargar en unos instantes.";
 }
}
async function loadNews(){
 const container=document.getElementById("news-grid");
 try{
  const response=await fetch("./data/news.json",{cache:"no-store"});
  if(!response.ok)throw new Error("Noticias todavía no publicadas");
  const payload=await response.json();
  const topics=payload.topics||[];
  if(!topics.length)throw new Error("No hay anuncios disponibles");
  container.innerHTML=topics.map(t=>'<a class="news-card" href="'+esc(t.url)+'" target="_blank" rel="noopener"><span class="news-icon">↗</span><span class="news-kicker">ANUNCIO OFICIAL · '+new Date(t.createdAt).toLocaleDateString("es-DO")+'</span><h3>'+esc(t.title)+'</h3><p>'+number(t.replies)+' respuestas · '+number(t.views)+' lecturas</p><span class="news-link">Leer anuncio <b>↗</b></span></a>').join("");
 }catch(error){
  console.warn("Noticias oficiales no disponibles:",error);
  container.innerHTML='<div class="news-loading">La actualización de noticias está en preparación. Consulta mientras tanto los <a href="https://devforum.roblox.com/c/updates/announcements/36" target="_blank" rel="noopener">anuncios oficiales de Roblox</a>.</div>';
 }
}
render();loadCatalog();loadNews();
