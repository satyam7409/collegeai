import { CloudClient } from "chromadb";
import dotenv from "dotenv";

dotenv.config({ path: "../../.env" });

const client = new CloudClient({
  apiKey: process.env.CHROMA_API_KEY,
  tenant: process.env.CHROMA_TENANT ,     // from your Chroma Cloud dashboard
  database: process.env.CHROMA_DATABASE, // from your Chroma Cloud dashboard
});

// Create or connect to collection
const chromaCollectionPromise = client.getOrCreateCollection({
  name: "collegeai_docs", // 👈 give your collection a name
});

export default chromaCollectionPromise;
