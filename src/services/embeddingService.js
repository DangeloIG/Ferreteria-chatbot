// embeddingService.js
// Simulación simple de embeddings (sin usar IA real)

import crypto from "crypto";

// 🔹 Genera un embedding simple (vector numérico simulado)
export function createEmbedding(text) {
  // Convertimos el texto en un hash numérico reproducible
  const hash = crypto.createHash("sha256").update(text).digest("hex");
  // Tomamos números del hash para formar un "vector" (ejemplo simulado)
  return Array.from({ length: 8 }, (_, i) => parseInt(hash.slice(i * 8, i * 8 + 8), 16) / 1e10);
}

// 🔹 Calcula similitud coseno entre dos vectores
function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (normA * normB);
}

// 🔹 Busca la FAQ más parecida (simulación de búsqueda vectorial)
export function searchFaq(userEmbedding, faqVectors) {
  let bestMatch = null;
  let bestScore = -1;
  for (const { question, answer, embedding } of faqVectors) {
    const score = cosineSimilarity(userEmbedding, embedding);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = { question, answer, score };
    }
  }
  return bestMatch;
}
