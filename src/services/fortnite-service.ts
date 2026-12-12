import axios from "axios";
import { FortniteShop } from "../types/fortnite.js";

const SHOP_URL = "https://fortnite-api.com/v2/shop";

export async function fetchStore(): Promise<FortniteShop> {
  const apiKey = process.env.FORT_API_KEY;

  const response = await axios.get(SHOP_URL, {
    headers: apiKey ? { Authorization: apiKey } : {},
  });

  const shopData = response.data?.data;

  if (!shopData?.date || !Array.isArray(shopData.entries)) {
    throw new Error("Resposta inesperada da API da loja do Fortnite.");
  }

  return { date: shopData.date, entries: shopData.entries };
}
