import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

const chatSchema = new mongoose.Schema({
  user_prompt: { type: String, required: true, trim: true },
  ai_response: { type: String, trim: true },
  model: { type: String, default: "gemini-3.5-flash-lite" }
}, { timestamps: true });

const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema);

const SYSTEM_PROMPT = `You are Lavender, a friendly and patient AI study buddy.
Explain difficult concepts in clear, simple English.
Break complex topics into steps and use examples when useful.
Be encouraging, accurate, and concise. If you are unsure, say so.`;

const ALLOWED_MODELS = ["gemini-3.5-flash-lite"];

let connectionPromise;
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not configured.");
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGO_URI)
      .catch((error) => { connectionPromise = null; throw error; });
  }
  await connectionPromise;
}

app.get("/", async (req, res, next) => {
  try {
    await connectDatabase();
    const chats = await Chat.find().sort({ createdAt: 1 }).lean();
    res.render("home", { chats, selectedModel: ALLOWED_MODELS[0] });
  } catch (error) { next(error); }
});

app.post("/new", async (req, res, next) => {
  try {
    await connectDatabase();
    const prompt = String(req.body.prompt || "").trim();
    const selectedModel = String(req.body.model || ALLOWED_MODELS[0]);
    if (!prompt) return res.redirect("/");
    if (prompt.length > 4000) return res.status(400).send("Please keep messages under 4,000 characters.");
    if (!ALLOWED_MODELS.includes(selectedModel)) return res.status(400).send("Invalid Gemini model selected.");

    // This starter app stores each turn as one MongoDB document.
    // Rebuild the conversation as alternating user/assistant messages.
    const previousChats = await Chat.find().sort({ createdAt: 1 }).lean();
    const messages = [];
    for (const chat of previousChats) {
      messages.push({ role: "user", content: chat.user_prompt });
      if (chat.ai_response) messages.push({ role: "assistant", content: chat.ai_response });
    }
    messages.push({ role: "user", content: prompt });

    const { text } = await generateText({
      model: google(selectedModel),
      system: SYSTEM_PROMPT,
      messages
    });

    await Chat.create({
      user_prompt: prompt,
      ai_response: text,
      model: selectedModel
    });
    res.redirect("/");
  } catch (error) { next(error); }
});

// Vercel uses the exported Express app. Local development starts its own listener.
if (process.env.NODE_ENV !== "production") {
  const port = process.env.PORT || 3000;
  connectDatabase()
    .then(() => app.listen(port, () => console.log(`Chat app running at http://localhost:${port}`)))
    .catch((error) => { console.error("Database connection failed:", error); process.exit(1); });
}

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).send("Something went wrong. Check the server logs and environment variables.");
});

export default app;
