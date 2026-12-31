export type RobloxGame = {
  id: number;
  name: string;
  creator: string;
  playing: number;
  visits: number;
  favoritedCount: number;
  imageUrl: string | null;
  description: string;
  url: string;
};

export const FEATURED_UNIVERSES = [
  { id: 994732206, name: "Blox Fruits" },
  { id: 4924922222, name: "Brookhaven RP" },
  { id: 7436755782, name: "Grow a Garden" },
  { id: 15101393044, name: "Dress To Impress" },
  { id: 1962086868, name: "Tower of Hell" },
  { id: 142823291, name: "Murder Mystery 2" },
  { id: 6516141723, name: "DOORS" },
  { id: 8737899170, name: "Pet Simulator 99" },
  { id: 13772394625, name: "Blade Ball" }
] as const;

export function normalizeRobloxGame(raw: any): RobloxGame {
  const id = Number(raw.universeId ?? raw.id ?? raw.rootPlaceId ?? raw.placeId ?? 0);
  return {
    id,
    name: String(raw.name ?? "Experiencia de Roblox"),
    creator: String(raw.creator?.name ?? raw.creatorName ?? "Creador de Roblox"),
    playing: Number(raw.playing ?? 0),
    visits: Number(raw.visits ?? 0),
    favoritedCount: Number(raw.favoritedCount ?? raw.favorites ?? 0),
    imageUrl: typeof raw.thumbnailUrl === "string" ? raw.thumbnailUrl : null,
    description: String(raw.description ?? ""),
    url: raw.rootPlaceId ? `https://www.roblox.com/games/${raw.rootPlaceId}` : id ? `https://www.roblox.com/games/${id}` : "https://www.roblox.com/discover"
  };
}
