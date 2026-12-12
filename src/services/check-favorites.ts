import { fetchStore } from "./fortnite-service.js";
import { sendNotification } from "./notify-service.js";
import { FortniteStoreEntry } from "../types/fortnite.js";

export type AlertKind = "entrou" | "ultimo-dia" | "so-hoje";

export interface FavoriteAlert {
  name: string;
  kind: AlertKind;
  inDate: string;
  outDate: string;
}

const day = (iso: string) => iso.slice(0, 10);
const normalize = (name: string) => name.toLowerCase().trim();

function entryNames(entry: FortniteStoreEntry): string[] {
  const names = [
    entry.bundle?.name,
    ...(entry.items ?? []).map((i) => i.name),
    ...(entry.brItems ?? []).map((i) => i.name),
    ...(entry.tracks ?? []).map((t: any) => t.title),
  ];
  return names.filter((n): n is string => typeof n === "string");
}

/**
 * Avisa um favorito só em dois momentos:
 * - no dia em que entra na loja ("entrou");
 * - no último dia dele na loja ("ultimo-dia").
 * Se entra e sai no mesmo dia, o aviso é "so-hoje".
 * Nos dias intermediários não há aviso, para não repetir a mesma mensagem.
 */
export async function checkFavorites(
  favorites: { name: string }[]
): Promise<FavoriteAlert[]> {
  if (favorites.length === 0) {
    console.log("⚠️ Nenhum favorito cadastrado, nada para comparar.");
    return [];
  }

  const { date, entries } = await fetchStore();
  const today = day(date);

  console.log(`🛒 Loja de ${today}: ${entries.length} ofertas.`);
  console.log("⭐ Favoritos:", favorites.map((f) => f.name));

  const alerts: FavoriteAlert[] = [];

  for (const fav of favorites) {
    const key = normalize(fav.name);
    const matches = entries.filter(
      (e) =>
        e.inDate &&
        e.outDate &&
        entryNames(e).some((n) => normalize(n) === key)
    );

    if (matches.length === 0) continue;

    // Um item pode aparecer em mais de uma oferta (sozinho e em pacote):
    // vale a entrada mais antiga e a saída mais tardia.
    const inDate = matches.map((m) => m.inDate!).sort()[0];
    const outDate = matches.map((m) => m.outDate!).sort().at(-1)!;

    const entered = day(inDate) === today;
    const leaving = day(outDate) === today;

    console.log(`🎯 ${fav.name} na loja: ${day(inDate)} → ${day(outDate)}`);

    if (entered || leaving) {
      const kind: AlertKind =
        entered && leaving ? "so-hoje" : entered ? "entrou" : "ultimo-dia";
      alerts.push({ name: fav.name, kind, inDate, outDate });
    } else {
      console.log("   ↳ já avisado na entrada; próximo aviso no último dia.");
    }
  }

  if (alerts.length > 0) {
    await sendNotification(alerts, date);
  } else {
    console.log("❌ Nenhum aviso para enviar hoje.");
  }

  return alerts;
}
