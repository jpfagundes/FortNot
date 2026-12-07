import "dotenv/config";
import express from "express";
import favoriteRoutes from "./routes/favorites-routes.js";
import { checkFavorites } from "./services/check-favorites.js";
import { listFavorites } from "./services/favorites-service.js";

const app = express();
app.use(express.json());

app.use("/favorites", favoriteRoutes);

app.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});

listFavorites()
  .then(checkFavorites)
  .then((result) => console.log("Teste manual:", result))
  .catch((err) => console.error("Erro no teste manual:", err));
