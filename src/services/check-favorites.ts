import { fetchStore } from "./fortnite-service.js";
import { sendNotification } from "./notify-service.js";
import { FortniteStoreEntry } from "../types/fortnite.js";

export async function checkFavorites(
  favorites: { name: string }[]
): Promise<string[]> {
  if (favorites.length === 0) {
    console.log("⚠️ Nenhum favorito cadastrado, nada para comparar.");
    return [];
  }

  const storeItems = await fetchStore();

  const shopItemNames: string[] = storeItems.flatMap(
    (entry: FortniteStoreEntry) => {
      const names: string[] = [];

      // 1️⃣ bundle.name
      if (entry.bundle?.name) {
        names.push(entry.bundle.name);
      }

      // 2️⃣ items[].name
      if (entry.items?.length) {
        names.push(...entry.items.map((i) => i.name));
      }

      // 3️⃣ brItems[].name
      if (entry.brItems?.length) {
        names.push(...entry.brItems.map((i) => i.name));
      }

      // 4️⃣ tracks[].title
      if (entry.tracks?.length) {
        names.push(...entry.tracks.map((t: any) => t.title));
      }

      return names;
    }
  );

  console.log(`🛒 ${shopItemNames.length} itens na loja hoje.`);
  console.log(
    "⭐ Favoritos:",
    favorites.map((f) => f.name)
  );

  const encontrados = favorites.filter((fav) =>
    shopItemNames.some(
      (shop) => shop.toLowerCase().trim() === fav.name.toLowerCase().trim()
    )
  );

  if (encontrados.length > 0) {
    const nomes = encontrados.map((e) => e.name);
    console.log("🎯 Encontrados na loja:", nomes);
    await sendNotification(nomes);
    return nomes;
  }

  console.log("❌ Nenhum favorito encontrado hoje.");
  return [];
}
