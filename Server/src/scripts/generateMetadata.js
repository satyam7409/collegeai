import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import PdfFile from "../models/PdfFile.js";

dotenv.config({ path: "../../.env" });
const MONGODB_URI=process.env.MONGODB_URI;
console.log(MONGODB_URI);
// const MONGODB_URI = "mongodb+srv://satyambansal008_db_user:F7NR6a8u1l0ZXqiS@cluster0.z29dk39.mongodb.net/";

await mongoose.connect(MONGODB_URI);

const BASE_URL = "https://storage.googleapis.com/collegeaibucket"; 

const pyqDir = "./data/PYQ"; // local folder copy
const syllabusDir = "./data/SYLLABUS"; // local folder copy

async function processPYQ() {
  const semesters = fs.readdirSync(pyqDir);

  for (const semFolder of semesters) {
    const semNumber = parseInt(semFolder.replace("sem", ""), 10);
    const files = fs.readdirSync(path.join(pyqDir, semFolder));

    for (const file of files) {
      const fileName = file.replace(".pdf", "");
      const [code, ...subjectParts] = fileName.split("-");
      const subject = subjectParts.join(" "); // ENGINEERING-PHYSICS → ENGINEERING PHYSICS
      const title = `${subject} (${code})`;

      const url = `${BASE_URL}/PYQ/${semFolder}/${file}`;

      await PdfFile.create({
        category: "PYQ",
        sem: semNumber,
        subject,
        title,
        url
      });

      console.log(`✅ Inserted ${file}`);
    }
  }
}


async function processSyllabus() {
  const files = fs.readdirSync(syllabusDir);

  for (const file of files) {
    const year = parseInt(file.replace(".pdf", ""), 10);
    const title = `Syllabus ${year}`;
    const url = `${BASE_URL}/syllabus/${file}`;

    await PdfFile.create({
      category: "SYLLABUS",
      year,
      title,
      url
    });

    console.log(`✅ Inserted SYLLABUS: ${file}`);
  }
}

await processPYQ();
// await processSyllabus();
console.log("🚀 Metadata inserted successfully");
process.exit();
