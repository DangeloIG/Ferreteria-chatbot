// src/controllers/chatbotController.js
import { processUserMessage } from "../services/chatbotService.js";

export async function handleMessage(req, res) {
  try {
    const { userId, message } = req.body;
    if (!userId || !message) {
      return res.status(400).json({ error: "userId y message son requeridos" });
    }

    const reply = await processUserMessage(userId, message);
    res.json({ reply });
  } catch (err) {
    console.error("Error en chatbotController:", err);
    res.status(500).json({ error: "Error procesando el mensaje" });
  }
}
