import fs from "node:fs/promises";

const games = [
  ["Brookhaven RP","4924922222","Social"],
  ["Blox Fruits","2753915549","Aventura"],
  ["Dress To Impress","15101393044","Creatividad"],
  ["DOORS","6516141723","Aventura"],
  ["Murder Mystery 2","142823291","Acción"],
  ["Tower of Hell","1962086868","Acción"],
  ["Arsenal","286090429","Acción"],
  ["BedWars","6872265039","Acción"],
  ["Fisch","16732694052","Aventura"],
  ["The Strongest Battlegrounds","10449761463","Acción"],
  ["Blade Ball","13772394625","Acción"],
  ["3008","2768379856","Aventura"]
];

async function getJson(url) {
  const response = await fetch(url, { headers: { "User-Agent": "RobloxNews-GitHubPages/1.0", "Accept": "application/json" } });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.json();
}

const catalog = await Promise.all(games.map(async ([fallbackName, placeId, category]) => {
  try {
    const mapping = await getJson(`https://apis.roblox.com/universes/v1/places/${placeId}/universe`);
    const universeId = String(mapping.universeId || "");
    if (!universeId) throw new Error("No universeId returned");
    return { fallbackName, placeId, category, universeId };
  } catch (error) {
    console.error(`Universe lookup failed for ${fallbackName}:`, error.message);
    return { fallbackName, placeId, category, universeId: null };
  }
}));

const ids = catalog.map(g => g.universeId).filter(Boolean);
if (ids.length) {
  const [gamesResponse, iconsResponse, thumbsResponse] = await Promise.all([
    getJson(`https://games.roblox.com/v1/games?universeIds=${ids.join(",")}`),
    getJson(`https://thumbnails.roblox.com/v1/games/icons?universeIds=${ids.join(",")}&size=512x512&format=Png&isCircular=false`),
    getJson(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?universeIds=${ids.join(",")}&countPerUniverse=1&size=768x432&format=Png&isCircular=false`).catch(() => ({ data: [] }))
  ]);
  const gameMap = new Map((gamesResponse.data || []).map(g => [String(g.id), g]));
  const iconMap = new Map((iconsResponse.data || []).map(x => [String(x.targetId), x.imageUrl]));
  const coverMap = new Map((thumbsResponse.data || []).map(x => {
    const cover = (x.thumbnails || []).find(t => t.imageUrl && (!t.state || t.state === "Completed"));
    return [String(x.universeId || x.universeID || x.id), cover?.imageUrl || null];
  }));
  for (const item of catalog) {
    if (!item.universeId) continue;
    const game = gameMap.get(item.universeId);
    item.name = game?.name || item.fallbackName;
    item.description = game?.description || "";
    item.icon = iconMap.get(item.universeId) || null;
    item.thumbnail = coverMap.get(item.universeId) || item.icon;
    item.playing = game?.playing ?? null;
    item.visits = game?.visits ?? null;
    item.favorites = game?.favoritedCount ?? null;
    item.genre = game?.genre || null;
    item.creator = game?.creator?.name || null;
    item.url = `https://www.roblox.com/games/${item.placeId}`;
  }
}

await fs.mkdir("docs/data", { recursive: true });
await fs.writeFile("docs/data/catalog.json", JSON.stringify({ updatedAt: new Date().toISOString(), games: catalog }, null, 2) + "\n");

try {
  const news = await getJson("https://devforum.roblox.com/c/updates/announcements/36.json");
  const topics = (news.topic_list?.topics || []).slice(0, 9).map(topic => ({
    id: topic.id, slug: topic.slug, title: topic.title,
    createdAt: topic.created_at, replies: topic.reply_count, views: topic.views,
    url: `https://devforum.roblox.com/t/${topic.slug}/${topic.id}`
  }));
  await fs.writeFile("docs/data/news.json", JSON.stringify({ updatedAt: new Date().toISOString(), topics }, null, 2) + "\n");
  console.log(`Saved ${topics.length} official news topics.`);
} catch (error) {
  console.error("News refresh failed; keeping the previous news snapshot:", error.message);
}

console.log(`Saved catalog data for ${catalog.filter(g => g.icon || g.thumbnail).length}/${catalog.length} experiences with images.`);
