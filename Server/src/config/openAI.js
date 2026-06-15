import { ChatOpenAI } from "@langchain/openai";
import dotenv from "dotenv"

dotenv.config();

export const classifierLLM = new ChatOpenAI({
  model: "o4-mini",
  apiKey: process.env.OPENAI_API_KEY,
  // temperature: 0,
  // maxCompletionTokens: 16, // required for o4-mini
});

export const ragLLM = new ChatOpenAI({
  modelName: "gpt-5",
  apiKey: process.env.OPENAI_API_KEY,
  // temperature: 0.2,
  // maxTokens: 900,
});

