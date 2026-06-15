import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";
import pdf_table_extractor from "pdf-table-extractor";
import { OpenAIEmbeddings } from "@langchain/openai";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import chromaCollectionPromise from "../config/chroma.js";

function processPDF(path, metadata) {
  return new Promise((resolve, reject) => {
    pdf_table_extractor(path, (result) => {
      const chunks = [];

      result.pageTables.forEach(page => {
        page.tables.forEach(table => {
          // Skip header row
          for (let i = 1; i < table.length; i++) {
            const [day, ...periods] = table[i];
            const chunkText = `[${metadata.year} Year | ${metadata.branch} | ${metadata.section}]\n` +
              `${day}:\n` +
              periods
                .map((subj, idx) => `${idx + 1}. ${subj}`)
                .join("\n");

            chunks.push({
              text: chunkText,
              metadata: { ...metadata, day }
            });
          }
        });
      });

      resolve(chunks);
    }, (err) => reject(err));
  });
}

// Usage example:
const metadata = { year: "3rd", branch: "IT", section: "A", type: "timetable" };
const filePath = "./timetables/3rd_year/IT/A.pdf";

const embeddingModel = new OpenAIEmbeddings({ model: "text-embedding-3-small" });
const vectorDB = new Chroma({ persistDirectory: "./db", embeddingFunction: embeddingModel });

const chunks = await processPDF(filePath, metadata);
await vectorDB.addDocuments(chunks.map(c => ({ pageContent: c.text, metadata: c.metadata })));
await vectorDB.persist();
