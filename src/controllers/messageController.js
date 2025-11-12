// src/controllers/messageController.js
import { getDbConnection } from "../config/db.js";
import { processUserMessage } from "../services/chatbotService.js";
import { getUserContext, setUserContext } from "../services/conversationService.js";

export const handleMessage = async (req, res, next) => {
  try {
    const { userId, message } = req.body;
    if (!message) return res.status(400).json({ error: "Mensaje vacío" });

    const context = await getUserContext(userId);
    const response = await processUserMessage(userId, message, context);

    context.lastMessage = message;
    context.lastResponse = response;
    await setUserContext(userId, context);

    const db = await getDbConnection();
    await db.query(
      "INSERT INTO conversations (user_id, message, response) VALUES (?, ?, ?)",
      [userId || null, message, response]
    );

    res.json({ reply: response });
  } catch (err) {
    console.error("Error en handleMessage:", err);
    next(err);
  }
};
