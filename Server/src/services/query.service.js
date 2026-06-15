// src/services/query.service.js
import fs from "fs";
import path from "path";
import { embed } from "./embedding.service.js";
import chromaCollectionPromise from "../config/chroma.js";
import { ragLLM } from "../config/openAI.js";

// Load precomputed intent embeddings (once at startup)
const intentEmbeddingsPath = path.resolve("./scripts/data/intent_embeddings.json");
const intentEmbeddings = JSON.parse(fs.readFileSync(intentEmbeddingsPath, "utf-8"));

// Cosine similarity
function cosineSimilarity(vecA, vecB) {
  const dot = vecA.reduce((acc, v, i) => acc + v * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((acc, v) => acc + v * v, 0));
  const magB = Math.sqrt(vecB.reduce((acc, v) => acc + v * v, 0));
  return dot / (magA * magB);
}

// Main classifier
export async function classifyIntent(message) {
  console.log("Classifying intent with embeddings for:", message);

  // 1. Embed the query
  const queryVector = await embed(message);

  // 2. Compare with all stored embeddings
  let bestMatch = null;
  let bestScore = -1;

  for (const item of intentEmbeddings) {
    const score = cosineSimilarity(queryVector, item.embedding);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item.label;
    }
  }

  console.log(`🔍 Best intent: ${bestMatch} (score=${bestScore.toFixed(3)})`);

  // 3. Apply threshold
  const threshold = 0.30; // adjust based on testing
  if (bestScore < threshold) {
    console.warn("⚠️ No confident match, defaulting to GENERAL");
    return "GENERAL";
  }

  return bestMatch;
}

// --- Step 2: handle RAG query ---
export async function handleRagQuery(user, message, category) {
  try {
    console.log(`🧠 Handling RAG query for category=${category}, user=${user.year || "N/A"}`);

    const queryEmbedding = await embed(message);
    const collection = await chromaCollectionPromise;

    // Step 1️⃣ — Build proper Chroma where filter
    let where = { category: { $eq: category } };

    if (category === "PYQ" && user.sem) {
      where = {
        $and: [
          { category: { $eq: category } },
          { sem: { $eq: user.sem } },
        ],
      };
    }

    if (category === "SYLLABUS" && user.year) {
      where = {
        $and: [
          { category: { $eq: category } },
          { year: { $eq: user.year } },
        ],
      };
    }

    console.log("📊 Querying Chroma with filter:", where);

    // Step 2️⃣ — Query Chroma
    const results = await collection.query({
      queryEmbeddings: [queryEmbedding],
      nResults: 5,
      where,
    });

    const docsFound = results?.documents?.[0]?.length || 0;
    console.log(`📚 RAG retrieved ${docsFound} documents`);

    if (!docsFound) {
      return {
        reply: "❌ No relevant documents found for your query.",
        sources: [],
      };
    }

    // Step 3️⃣ — Build context
    const context = results.documents.flat().join("\n\n");

    // Step 4️⃣ — Create prompt
    const systemPrompt = `You are a helpful and precise college assistant.
Use ONLY the provided context to answer.
If the context doesn't contain the answer, say: "I couldn't find a precise answer in the provided documents."`;

    const userPrompt = `
Relevant context:
${context || "(no relevant context found)"}

User's query: "${message}"
`;

    // Step 5️⃣ — Call LLM
    const resp = await ragLLM.invoke([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ]);

    const answer = resp?.content?.trim() || "I couldn't find an answer.";
    const sources =
      (results.metadatas || []).flat().map((m) => m.url).filter(Boolean);

    return {
      reply: answer,
      sources,
    };

  } catch (err) {
    console.error("❌ Error in handleRagQuery:", err);
    return {
      reply: "⚠️ Something went wrong while processing your query.",
      sources: [],
    };
  }
}

