// src/scripts/deleteChunks.js
import dotenv from "dotenv";
import chromaCollectionPromise from "../config/chroma.js";

dotenv.config({ path: "../../.env" });

(async () => {
  try {
    const collection = await chromaCollectionPromise;

    const all = await collection.get(); // get all stored docs
    if (all.ids.length > 0) {
      await collection.delete({ ids: all.ids });
      console.log(`🗑️ Deleted ${all.ids.length} chunks from '${collection.name}'`);
    } else {
      console.log("⚠️ No chunks found in collection.");
    }
  } catch (err) {
    console.error("❌ Error deleting chunks:", err);
  } finally {
    process.exit();
  }
})();
