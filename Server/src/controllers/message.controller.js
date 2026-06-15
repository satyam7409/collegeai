import User from "../models/User.js";
import ChatMessage from "../models/ChatMessage.js";
import { classifyIntent, handleRagQuery } from "../services/query.service.js";
import { parseOnboardingInput } from "../utils/parser.js";
import { ragLLM } from "../config/openAI.js";
import {getPdfUrl} from "../services/getPdfUrl.js";

export const handleMessage = async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;
    if (!phoneNumber || !message) {
      return res.status(400).json({ error: "phoneNumber and message are required" });
    }

    // 🔹 Find or create user
    let user = await User.findOne({ phoneNumber });
    if (!user) {
      user = await User.create({ phoneNumber, sem: null, year: null });
      return res.json({
        reply: "👋 Welcome! Please tell me your year and semester to get started.",
        onboarded: false,
      });
    }

    // 🔹 Onboarding flow
    if (!user.sem || !user.year) {
      const parsed = parseOnboardingInput(message);
      if (parsed) {
        user.year = parsed.year;
        user.sem = parsed.sem;
        user.branch = parsed.branch;
        user.onboarded = true;
        await user.save();

        return res.json({
          reply: `✅ Onboarding complete! Year ${user.year}, Sem ${user.sem}${
            user.branch ? ", Branch " + user.branch : ""
          }.`,
          onboarded: true,
        });
      }
      return res.json({
        reply: "ℹ️ Please provide your year and semester (e.g., Year 2, Sem 3 CSE).",
        onboarded: false,
      });
    }

    // 🔹 Query flow
    await ChatMessage.create({ userId: user._id, role: "user", content: message });
    console.log(" userId");

    
    //workflow start
    // Step 1: classify intent
    const intent = await classifyIntent(message);
    console.log("Classified intent:", intent);

    let response;

    // 🔹 Case 1: Direct PDF request
    if (intent.endsWith("_DOC")) {
  console.log("Inside PDF request");

  let category = null;
  if (intent.startsWith("PYQ")) category = "PYQ";
  else if (intent.startsWith("SYLLABUS")) category = "SYLLABUS";
  else if (intent.startsWith("TIMETABLE")) category = "TIMETABLE";
  const url = await getPdfUrl({
    category,
    sem: user.sem,
    year: user.year,
    branch: user.branch,
    subject: message, // user’s message → fuzzy match subject
  });

  response = url
    ? { reply: `📄 Here’s the PDF you requested: ${url}`, sources: [url] }
    : { reply: "❌ Sorry, I couldn’t find that PDF.", sources: [] };
    }

    // 🔹 Case 2: RAG query
    else if (intent.endsWith("_QUERY") || intent.endsWith("TIMETABLE")) {
      console.log("Inside RAG query");
       response = await handleRagQuery(user, message, intent.split("_")[0]);
       console.log("RAG response:", response);
       
    }

    // 🔹 Case 3: General question
else {
  console.log("Inside general question");

  const systemPrompt = `You are a helpful, concise assistant for college students. Keep answers short and relevant.`;

  // LangChain invoke
  const resp = await ragLLM.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: message },
  ]);

  response = { reply: resp.content.trim(), sources: [] };
}

    // Save assistant reply
    await ChatMessage.create({ userId: user._id, role: "assistant", content: response.reply });

    return res.json({
      onboarded: true,
      intent,
      reply: response.reply,
      sources: response.sources,
    });
  } catch (err) {
    console.error("❌ Error in handleMessage:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
