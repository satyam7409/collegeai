import mongoose from "mongoose";

const pdfFileSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ["PYQ", "SYLLABUS", "TIMETABLE"],
    required: true
  },
  sem: { type: Number },       // only for PYQ
  year: { type: Number },      // for SYLLABUS or TIMETABLE
  branch: { type: String },    // only for TIMETABLE
  subject: { type: String },   // only for PYQ
  title: { type: String },     // human-friendly title
  url: { type: String, required: true }, // GCP public link
  uploadedAt: { type: Date, default: Date.now }
});

export default mongoose.model("PdfFile", pdfFileSchema);
