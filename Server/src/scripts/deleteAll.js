// quick script (deleteAll.js)
import mongoose from "mongoose";
import dotenv from "dotenv";
import PdfFile from "../models/PdfFile.js";

dotenv.config({ path: "../../.env" });
const MONGODB_URI=process.env.MONGODB_URI;
console.log(MONGODB_URI);

await mongoose.connect(MONGODB_URI);
console.log("connected");


// await PdfFile.deleteMany({ category: "PYQ" }); 
// await PdfFile.deleteMany({ category: "SYLLABUS" });
// await PdfFile.deleteMany({ category: "TIMETABLE" });
console.log("🗑️ All PYQ docs deleted");

process.exit();
