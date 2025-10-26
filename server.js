import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable JSON + CORS
app.use(express.json());
app.use(cors());

// 🧭 Resolve file paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🗂️ Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// 🧠 Chat route for Bassi AI
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;

  try {
    const response = await axios({
      method: "POST",
      url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      headers: {
        "Content-Type": "application/json",
      },
      data: {
        contents: [
          {
            role: "user",
            parts: [{ text: userMessage }],
          },
        ],
      },
    });

    const botReply =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Sorry, I couldn’t generate a reply.";

    res.json({ reply: botReply });
  } catch (error) {
    console.error(
      "❌ Gemini API error:",
      error.response?.data || error.message
    );
    res
      .status(500)
      .json({ reply: "Error: Unable to fetch reply from Gemini API." });
  }
});




// 🚀 Start server
app.listen(PORT, () => {
  console.log(`🚀 Anubhav AI running at http://localhost:${PORT}`);
});
