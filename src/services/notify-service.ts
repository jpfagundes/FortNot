import axios from "axios";
import type { FavoriteAlert } from "./check-favorites.js";

const TIME_ZONE = "America/Sao_Paulo";

function part(date: Date, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: TIME_ZONE, ...options })
    .format(date);
}

// "14/12"
function formatDay(iso: string) {
  return part(new Date(iso), { day: "2-digit", month: "2-digit" });
}

// "20h59"
function formatTime(iso: string) {
  const d = new Date(iso);
  const h = part(d, { hour: "2-digit", hour12: false });
  const m = part(d, { minute: "2-digit" }).padStart(2, "0");
  return `${h}h${m}`;
}

function buildMessage(alerts: FavoriteAlert[], shopDate: string) {
  const arrived = alerts.filter((a) => a.kind !== "ultimo-dia");
  const leaving = alerts.filter((a) => a.kind === "ultimo-dia");
  // shopDate é meia-noite UTC; em UTC o dia é o próprio dia da loja
  const shopDay = new Date(shopDate).toLocaleDateString("pt-BR", {
    timeZone: "UTC",
    day: "2-digit",
    month: "2-digit",
  });

  const lines = [`🛒 **FortNot · loja de ${shopDay}**`];

  if (arrived.length > 0) {
    lines.push("", "🆕 **Chegaram na loja**");
    for (const a of arrived) {
      lines.push(
        a.kind === "so-hoje"
          ? `• ${a.name} (só hoje, sai às ${formatTime(a.outDate)})`
          : `• ${a.name} (fica até ${formatDay(a.outDate)} às ${formatTime(a.outDate)})`
      );
    }
  }

  if (leaving.length > 0) {
    lines.push("", "⏰ **Último dia na loja**");
    for (const a of leaving) {
      lines.push(`• ${a.name} (sai hoje às ${formatTime(a.outDate)})`);
    }
  }

  lines.push("", "_Horários de Brasília._");
  return lines.join("\n");
}

export async function sendNotification(alerts: FavoriteAlert[], shopDate: string) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    throw new Error("A variável DISCORD_WEBHOOK_URL não está definida.");
  }

  await axios.post(webhookUrl, { content: buildMessage(alerts, shopDate) });

  console.log("Notificação enviada:", alerts.map((a) => `${a.name} (${a.kind})`));
}
