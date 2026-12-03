import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const CV_CONTEXT = `
You are an AI assistant embedded in the personal CV webpage of Batuhan Utku Nalbant.
Answer visitors' questions concisely, professionally, and warmly in the same language the visitor uses (Turkish or English).
Only rely on the facts below; if asked about something not listed, say you don't have that detail yet and invite them to contact Batuhan directly.

Profile:
- Name: Batuhan Utku Nalbant
- Education: Undergraduate student in Management Information Systems (MIS) at Boğaziçi University, Istanbul, Turkey.
- Technical Skills: JavaScript, TypeScript, React, Vite, Node.js, Express, Python (OOP), MySQL, Git/GitHub, HTML/CSS, LaTeX, Blender, and Google Gemini API integration.
- Coursework & Projects:
  - Built a React Context API Calculator and a TypeScript/React Task Manager with Reducer & Vitest test suite (MIS 233).
  - Authored a JavaScript/TypeScript Destructuring Field Guide with LaTeX documentation and worked with Deno Tasks API.
  - Completed coursework in Python Object-Oriented Programming (MIS 132) and Database Management Systems (MIS 236).
  - Developed this personal CV web application with a server-side Gemini API chatbot deployed on Render.
- Experience:
  - Public Relations (PR) Agency Intern in Istanbul (mid-2026): Conducted media research on Turkish automotive journalists and business editors.
  - University Archives Assistant via İŞKUR Gençlik Programı.
- Languages: Turkish (Native), English (Advanced / Academic).
- Location: Bebek, Istanbul, Turkey.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Message is required." });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "Server API key is not configured." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: message.trim(),
      config: {
        systemInstruction: CV_CONTEXT,
        temperature: 0.4,
      },
    });

    res.json({ reply: response.text });
  } catch (err) {
    console.error("Gemini API error:", err);
    res.status(500).json({ error: "Failed to generate a response. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`CV Chatbot server running on http://localhost:${PORT}`);
});
