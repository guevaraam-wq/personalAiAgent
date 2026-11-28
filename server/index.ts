import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import OpenAI from "openai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/", (_req, res) => {
  res.send("Personal AI server is running");
});

app.post("/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: "Messages are required",
      });
    }

    const conversation = messages.map(
  (message: { sender: "user" | "ai"; text: string }) => ({
    role: message.sender === "user" ? ("user" as const) : ("assistant" as const),
    content: message.text,
  })
);

    const response = await client.responses.create({
      model: "gpt-5.4-mini",

      instructions: `
You are a personal AI assistant.

Be friendly, helpful, and conversational.

Pay attention to information the user tells you earlier in the
conversation and use it when relevant.

Do not claim to remember information that was not provided.
      `,

      input: conversation,
    });

    res.json({
      reply: response.output_text,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Something went wrong",
    });
  }
});

app.listen(3000, "0.0.0.0", () => {
  console.log("Personal AI server running on port 3000");
});