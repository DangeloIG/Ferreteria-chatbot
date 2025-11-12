// src/controllers/messengerController.js
import dotenv from "dotenv";
dotenv.config();
import fetch from "node-fetch";
import { processUserMessage } from "../services/chatbotService.js";

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;

// GET Webhook verification
export const verifyWebhook = (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("✅ WEBHOOK_VERIFICADO con Facebook");
    return res.status(200).send(challenge);
  } else {
    return res.sendStatus(403);
  }
};

// POST Webhook
export const handleWebhook = async (req, res) => {
  const body = req.body;

  if (body.object === "page") {
    for (const entry of body.entry) {
      const event = entry.messaging?.[0];
      if (!event) continue;
      const senderId = event.sender.id;

      if (event.message?.text) {
        const reply = await processUserMessage(senderId, event.message.text);
        await sendMessage(senderId, reply);
      }

      if (event.postback) {
        await sendMessage(senderId, `Recibí tu postback: "${event.postback.payload}"`);
      }
    }
    return res.sendStatus(200);
  } else {
    return res.sendStatus(404);
  }
};

async function sendMessage(recipientId, messageText) {
  const url = `https://graph.facebook.com/v21.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`;
  const payload = { recipient: { id: recipientId }, message: { text: messageText } };

  try {
    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await resp.json();
    console.log("✅ Mensaje enviado:", data);
  } catch (err) {
    console.error("❌ Error enviando mensaje:", err);
  }
}
