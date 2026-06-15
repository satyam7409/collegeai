// src/services/embedding.service.js
import { OpenAIEmbeddings } from "@langchain/openai";
import dotenv from "dotenv";

dotenv.config({ path: "../../.env" });

// if (!process.env.OPENAI_API_KEY) {
//   throw new Error("❌ OPENAI_API_KEY missing in .env");
// }

// Initialize embeddings
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  model: "text-embedding-3-small", // fast + cheap
});

/**
 * Generate embedding vector for a query string
 * @param {string} text 
 * @returns {Promise<number[]>} embedding vector
 */
export async function embed(text) {
  return embeddings.embedQuery(text);
}
