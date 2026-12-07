import "dotenv/config";
import { checkFavorites } from "./services/check-favorites.js";
import { loadFavoritesFromFile } from "./services/favorites-file.js";

export async function run() {
  console.log("🔍 Iniciando checagem diária da loja...");

  try {
    const favorites = await loadFavoritesFromFile();
    await checkFavorites(favorites);
    console.log("✔️ checkFavorites finalizado com sucesso");
  } catch (err) {
    console.error("❌ Erro ao executar checkFavorites:", err);
    process.exitCode = 1;
  }
}

run();
