// src/services/chatbotService.js
import { getDbConnection } from "../config/db.js";
import { createOrder } from "./orderService.js";
import { getVectorResponse } from "./vectorService.js";
import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const conversationContext = {};

export const processUserMessage = async (userId, message) => {
  const db = await getDbConnection();

  const faqResponse = await getVectorResponse(message);
  if (faqResponse) return faqResponse;

  if (/quiero comprar|pedido|cotización/i.test(message)) {
    conversationContext[userId] = { stage: "awaiting_order_items", orderItems: [] };
    return "Perfecto 👷‍♂️, envíame los productos y cantidades (ej: Cemento 2, Taladro 1)";
  }

  if (conversationContext[userId]?.stage === "awaiting_order_items") {
    const items = parseItems(message);
    if (items.length === 0) return "No entendí los productos, envíalos así: Cemento 2, Taladro 1";

    let total = 0;
    const detailedItems = [];
    for (const item of items) {
      const [product] = await db.query("SELECT * FROM products WHERE name LIKE ?", [`%${item.product}%`]);
      if (!product[0]) continue;
      total += product[0].price * item.quantity;
      detailedItems.push({ ...product[0], quantity: item.quantity });
    }

    conversationContext[userId].orderItems = detailedItems;
    conversationContext[userId].stage = "awaiting_confirmation";

    let reply = "📄 Cotización generada:\n";
    detailedItems.forEach(i => {
      reply += `- ${i.name}: ${i.quantity} x S/ ${i.price} = S/ ${i.price * i.quantity}\n`;
    });
    reply += `Total: S/ ${total}\n\n¿Deseas confirmar tu pedido? (Sí / No)`;
    return reply;
  }

  if (conversationContext[userId]?.stage === "awaiting_confirmation") {
    if (/sí|si/i.test(message)) {
      const orderItems = conversationContext[userId].orderItems;
      const orderId = await createOrder(db, {
        name: "Usuario Messenger",
        phone: "000000000",
        address: "Por definir",
        description: "Pedido vía chatbot",
        items: orderItems.map(i => ({ product_id: i.id, quantity: i.quantity }))
      });
      delete conversationContext[userId];
      return `✅ Pedido confirmado. Tu número de orden es ${orderId}`;
    } else {
      delete conversationContext[userId];
      return "❌ Pedido cancelado.";
    }
  }

  // Fallback IA
  const chat = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: "Eres un asistente útil para una ferretería." }, { role: "user", content: message }],
  });

  return chat.choices[0].message.content || "Por ahora no cuento con la información solicitada.";
};

function parseItems(text) {
  const regex = /([\w\s]+)\s+(\d+)/g;
  const items = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    items.push({ product: match[1].trim(), quantity: parseInt(match[2]) });
  }
  return items;
}
