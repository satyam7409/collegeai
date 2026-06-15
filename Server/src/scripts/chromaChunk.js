// src/scripts/uploadChunks.js
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";
import pdf from "pdf-parse";
import { OpenAIEmbeddings } from "@langchain/openai";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import chromaCollectionPromise from "../config/chroma.js";
import { log } from "console";

dotenv.config({ path: "../../.env" });

const pyqDir = "./data/PYQ";
const syllabusDir = "./data/syllabus";
const BASE_URL = "https://storage.googleapis.com/collegeaibucket";

// ✅ OpenAI embeddings
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  model: "text-embedding-3-small", 
});

// ✅ Splitter config (tuned for good recall)
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1200,
  chunkOverlap: 100,
});

// --- Helper: extract text from PDF ---
async function processPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdf(dataBuffer);

    let text = pdfData.text || "";
    // text = text.replace(/\s+/g, " ").trim();
text = pdfData.text.replace(/\n\s*\n/g, '\n').trim();

    // console.log(`Extracted ${text.length} chars from ${filePath}`);
    // console.log(text.slice(0, 1000)); // log first 500 chars
    
    return text;
  } catch (err) {
    console.error(`❌ Error reading PDF ${filePath}:`, err.message);
    return "";
  }
}

// --- Helper: store chunks in ChromaDB ---
async function storeChunksInChroma(chunks, metadata) {
  try {
    const collection = await chromaCollectionPromise;

    const texts = chunks.map((chunk) => chunk.pageContent);
    const embeddingsArray = await embeddings.embedDocuments(texts);
    const ids = chunks.map(() => uuidv4());

    await collection.add({
      ids,
      embeddings: embeddingsArray,
      documents: texts,
      metadatas: chunks.map(() => metadata),
    });

    console.log(`✅ Stored ${chunks.length} chunks for ${metadata.title}`);
  } catch (err) {
    console.error("❌ Error storing chunks in Chroma:", err.message);
  }
}

// --- Processing PYQ PDFs ---
// async function processPYQ() {
//   console.log("📘 Processing PYQ files...");
//   const semesters = fs.readdirSync(pyqDir);

//   for (const semFolder of semesters) {
//     const semNumber = parseInt(semFolder.replace("sem", ""), 10);
//     const files = fs.readdirSync(path.join(pyqDir, semFolder));

//     for (const file of files) {
//       if (!file.endsWith(".pdf")) continue;

//       const filePath = path.join(pyqDir, semFolder, file);
//       const fileName = file.replace(".pdf", "");
//       const [code, ...subjectParts] = fileName.split("-");
//       const subject = subjectParts.join(" ").replace(/_/g, " ");
//       const title = `${subject} (${code})`;
//       const url = `${BASE_URL}/PYQ/${semFolder}/${file}`;

//       console.log(`🧩 Processing: ${title}`);

//       const text = await processPDF(filePath);
//       if (!text) continue; // skip empty PDFs

//       const chunks = await splitter.createDocuments([text]);

//       await storeChunksInChroma(chunks, {
//         category: "PYQ",
//         sem: semNumber,
//         subject,
//         title,
//         url,
//       });
//     }
//   }

//   console.log("🎯 Finished processing PYQs.");
// }

// --- Processing Syllabus PDFs ---
async function processSyllabus() {
  console.log("📕 Processing Syllabus files...");
  const files = fs.readdirSync(syllabusDir);

  for (const file of files) {
    if (!file.endsWith(".pdf")) continue;

    const filePath = path.join(syllabusDir, file);
    const year = parseInt(file.replace(".pdf", ""), 10);



    const text = await processPDF(filePath);
    if (!text) continue;

    const chunks = await splitter.createDocuments([text]);

    await storeChunksInChroma(chunks, {
      category: "SYLLABUS",
      year,
    });
  }

  console.log("🎯 Finished processing Syllabus.");
}

// --- Main Runner ---
// (async () => {
//   try {
//     // await processPYQ();
//     await processSyllabus();
//     console.log("🚀 All chunks stored successfully in ChromaDB");
//   } catch (error) {
//     console.error("❌ Error during chunking:", error);
//   } finally {
//     process.exit();
//   }
// })();

(async ()=>{
  try{
      await processPDF("./data/timetable/3rd year/CSE/3CSA.pdf");
      console.log("✅ PDF processed successfully");
  }
  catch(err){
    console.error("❌ Error during chunking:", err);
  } finally{
    process.exit();
  }
})();


