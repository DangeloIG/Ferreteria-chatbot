// src/services/vectorService.js
import OpenAI from "openai";
import { cosineSimilarity } from "../utils/math.js";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const faqData = [
  { question: "¿Cuál es el horario de atención?", answer: "Nuestro horario es de lunes a sábado de 8 a.m. a 6 p.m." },
  { question: "¿Dónde están ubicados?", answer: "Av. Los Andes 245, Ica." },
  { question: "¿Tienen delivery?", answer: "Sí, realizamos envíos dentro de la ciudad sin costo." }
];

let faqEmbeddings = [];

export const loadFaqEmbeddings = async () => {
  faqEmbeddings = await Promise.all(
    faqData.map(async (item) => {
      const embedding = await client.embeddings.create({ model: "text-embedding-3-small", input: item.question });
      return { ...item, vector: embedding.data[0].embedding };
    })
  );
};

export const getVectorResponse = async (message) => {
  const userEmbedding = await client.embeddings.create({ model: "text-embedding-3-small", input: message });
  const userVector = userEmbedding.data[0].embedding;

  let bestMatch = null;
  let bestScore = -1;

  for (const faq of faqEmbeddings) {
    const score = cosineSimilarity(userVector, faq.vector);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  if (bestScore > 0.75) return bestMatch.answer;
  return null;
};
