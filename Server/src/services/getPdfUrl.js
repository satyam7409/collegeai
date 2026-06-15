// src/services/pdf.service.js
import PdfFile from "../models/PdfFile.js";
import Fuse from "fuse.js";

export async function getPdfUrl({ category, sem, year, branch, subject }) {
  try {
    console.log("Fetching PDF URL for:", { category, sem, year, branch, subject });
    
    let query = { category };
    console.log("Initial query:", query);
    
    if (sem) query.sem = sem;
    // if (year) query.year = year;
  
    // Fetch candidate docs from Mongo
    console.log("Querying database with:", query);
    
    const docs = await PdfFile.find(query).lean();
    console.log(`Found ${docs.length} documents in category ${category} with filters:`, query);
    
    if (!docs.length) return null;
    console.log(`Found ${docs.length} candidate documents.`);
    // If it's PYQ with subject, apply fuzzy search
    if (category === "PYQ" && subject) {
      console.log("Applying fuzzy search for subject:", subject);
      
      const fuse = new Fuse(docs, {
        keys: ["subject"],   // match against subject field
        threshold: 0.4,      // lower = stricter (0.2-0.4 good balance)
      });

      const results = fuse.search(subject);

      if (results.length > 0) {
        console.log("Fuzzy search results:", results);
        
        return results[0].item.url; // best match
      }
    }

    // If it's TIMETABLE with branch, fuzzy match branch
    if (category === "TIMETABLE" && branch) {
      const fuse = new Fuse(docs, {
        keys: ["branch"],
        threshold: 0.3,
      });

      const results = fuse.search(branch);

      if (results.length > 0) {
        return results[0].item.url;
      }
    }

    // If no fuzzy needed (like SYLLABUS)
    if (docs.length > 0) return docs[0].url;

    return null;
  } catch (err) {
    console.error("❌ Error in getPdfUrl:", err);
    return null;
  }
}
