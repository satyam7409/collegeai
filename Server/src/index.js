import express from "express";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import messageRoutes from "./routes/message.routes.js";
import whatsappRoutes from "./routes/whatsapp.routes.js";

dotenv.config();

const app = express();
app.use(express.json());

try {
  await connectDB(); // ensure DB connects
  console.log("✅ Database connected");
} catch (err) {
  console.error("❌ DB connection failed:", err.message);
  process.exit(1);
}

app.use("/app", whatsappRoutes);


app.use("/api", messageRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to My College AI API");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
