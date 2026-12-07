import { readFile } from "node:fs/promises";
import path from "node:path";

export interface FavoriteEntry {
  name: string;
  type: string; // "skin" | "emote"
}

const FAVORITES_PATH =
  process.env.FAVORITES_FILE ?? path.resolve(process.cwd(), "favorites.json");

export async function loadFavoritesFromFile(): Promise<FavoriteEntry[]> {
  const raw = await readFile(FAVORITES_PATH, "utf-8");
  const data: unknown = JSON.parse(raw);

  if (!Array.isArray(data)) {
    throw new Error(`${FAVORITES_PATH} deve conter uma lista de favoritos.`);
  }

  return data.map((item, i) => {
    if (typeof item?.name !== "string" || !item.name.trim()) {
      throw new Error(`Favorito na posição ${i} de ${FAVORITES_PATH} não tem "name".`);
    }
    return { name: item.name, type: String(item.type ?? "") };
  });
}
