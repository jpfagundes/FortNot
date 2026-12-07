import axios from "axios";

export async function sendNotification(items: string[]) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;

  if (!webhookUrl) {
    throw new Error("A variável DISCORD_WEBHOOK_URL não está definida.");
  }

  await axios.post(webhookUrl, {
    content: `🎉 **Itens que você queria chegaram na loja!**\n\n${items
      .map((i) => `• ${i}`)
      .join("\n")}`,
  });

  console.log("Notificação enviada:", items);
}
