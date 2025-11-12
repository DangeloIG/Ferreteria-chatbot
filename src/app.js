// src/app.js
import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import chatbotRoutes from "./routes/chatbotRoutes.js";



import messageRoutes from "./routes/messageRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import messengerRoutes from "./routes/messengerRoutes.js";

import { logger } from "./middleware/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { loadFaqEmbeddings } from "./services/vectorService.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(logger);

(async () => {
  try {
    await loadFaqEmbeddings();
    console.log("✅ Embeddings FAQ cargados");
  } catch (err) {
    console.error("⚠️ Error cargando embeddings:", err.message);
  }
})();

app.use("/api", messageRoutes);
app.use("/api", orderRoutes);
app.use("/", messengerRoutes);
app.use("/api", chatbotRoutes); // << esta línea faltaba


app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en puerto ${PORT}`));
