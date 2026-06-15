import {OpenAIEmbeddings} from "@langchain/openai";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();
const intents = [
  {
    label: "PYQ_DOC",
    samples: [
      "User is requesting a past year question paper PDF file",
      "Send me the PYQ document",
      "Give me previous exam papers PDF",
      "I want the past exam question paper file",
      "PYQ of any subject",
      "Past year question paper document",
      "Previous years question paper file",
      "Exam question paper PDF",
      "Past exam paper document",
      "Previous exam question paper PDF", 
      "last year question paper document",
      "last year exam paper PDF",
      "old question paper document",
    ],
  },
  {
    label: "SYLLABUS_DOC",
    samples: [
      "User is requesting the syllabus PDF file",
      "Give me syllabus document",
      "Send syllabus file",
      "Provide syllabus PDF for my year",
      "I want the syllabus document",
      "Syllabus of any subject",
      "Syllabus PDF file",
      "Syllabus document for my branch",
      "Syllabus file for semester 4",
      "Syllabus PDF for 3rd year",
      "syllabus of any subject",
      "syllabus pdf file",
      "syllabus document for my branch",
      "Syllabus for my year , brnach and sem",
      "Syllabyus of any subject",
    ],
  },
  {
    label: "SYLLABUS_QUERY",
    samples: [
      "User is asking about syllabus content",
      "What topics are in the syllabus",
      "Tell me syllabus details for semester 3",
      "Explain the syllabus of my branch",
      "What is included in the syllabus",
      "Syllabus content for 2nd year",
      "Topics covered in syllabus",
      "Syllabus overview for my course",  
      "what is the syllabus of any subject",
      "Syllabus details for semester 3",
      "Syllabus of my branch",
      "topics included in the syllabus",
    ],
  },
  {
    label: "TIMETABLE",
    samples: [
      "User wants timetable or class schedule",
      "When is my class tomorrow",
      "Send me timetable for 2nd year",
      "What is today’s lecture schedule",
      "What time is my next class",
      "Class timetable for 3rd year",
      "Lecture schedule for my branch",
      "Timetable",
      "class schedule for today",
      "timetable for 2nd year",
      "Timetable for today",
      "today's lecture schedule",
      "next class time",
      "class timetable for my branch",
        ],
  },
  {
    label: "GENERAL",
    samples: [
      "What is a given topic",
      "Explain a concept",
      "How does something work",
      "Define a term",
      "Give me information about a subject",
      "Provide details on a topic",
      "I want to learn about something",
      "Can you explain this to me",
      "General conversation or small talk",
      "Tell me a joke",
      "How are you",
      "Who made you",
      "Random question not about docs",
      "Query related to college life",
      "Just chatting",
      "What's your name",
      "How's the weather",
      "Tell me something interesting",
      "Who is your creator",
      "Any question not related to documents",
    ],
  },
];

console.log(`🧠 Generating embeddings for ${intents.length} intents...`);

const embeddings = new OpenAIEmbeddings({
  openAIApiKey: process.env.OPENAI_API_KEY,
  model: "text-embedding-3-small",
});

(async () => {
  const output = [];

  for (const intent of intents) {
    for (const sample of intent.samples) {
      const vector = await embeddings.embedQuery(sample);
      output.push({
        label: intent.label,
        text: sample,
        embedding: vector,
      });
    }
  }

  // Save JSON
  const filePath = path.resolve("./data/intent_embeddings.json");
  fs.writeFileSync(filePath, JSON.stringify(output, null, 2));
  console.log(`✅ Intent embeddings saved to ${filePath}`);
})();


console.log("💡 Note: For better results, consider adding more samples per intent.");

