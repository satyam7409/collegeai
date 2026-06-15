// src/services/history.service.js
import ChatMessage from "../models/ChatMessage.js";

/**
 * Build a string of the last N messages for a user
 * Example output:
 * User: Hi
 * Assistant: Hello! How can I help?
 * User: Give me sem 3 DBMS pyq
 */
export async function buildConversationHistory(userId, limit = 5) {
  const messages = await ChatMessage.find({ userId })
    .sort({ createdAt: -1 }) // latest first
    .limit(limit)
    .lean();

  // Reverse so oldest → newest
  const ordered = messages.reverse();

  return ordered
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n");
}
