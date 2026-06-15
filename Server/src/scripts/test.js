import fs from "fs";
import pdf from "pdf-parse";
import path from "path";

const filePath = path.resolve("./data/timetable/3rd year/CSE/3CSA.pdf");

const dataBuffer = fs.readFileSync(filePath);
pdf(dataBuffer).then(data => {
  console.log("✅ Extracted text length:", data.text.length);
  console.log("--------------------------------");
  console.log(data.text.slice(0, 1000)); // log first 1000 chars
});