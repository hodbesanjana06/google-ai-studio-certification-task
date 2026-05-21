import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post("/api/generate-email", async (req, res) => {
  try {
    const { purpose, recipient, tone, keyPoints, senderName, attachments } = req.body;

    if (!purpose) {
      return res.status(400).json({ error: "Purpose is required" });
    }

    const prompt = `
      You are an expert email writing assistant. Generate a clear, professional, and context-aware email based on the following details:
      
      Purpose: ${purpose}
      Recipient: ${recipient || 'Not specified'}
      Tone: ${tone || 'Formal'}
      Key Points: ${keyPoints || 'None specified'}
      Attachments to mention: ${attachments || 'No specific attachments'}
      Sender Name: ${senderName || 'Sender'}

      Instructions:
      1. Write a complete, well-structured email.
      2. If attachments are specified, make sure to explicitly mention them in the body (e.g., "Please find the [Attachment Name] attached").
      3. Follow this structure:
         Subject: [Clear and relevant subject line]
         Greeting: [Appropriate salutation]
         Body: [Opening line, Main content, Closing line]
         Sign-off: [Professional closing and Sender Name]
      4. Adjust tone strictly: ${tone || 'Formal'}.
      5. Keep it concise and grammatically correct.
      6. Do not add any extra explanations outside the email content.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    res.json({ email: response.text });
  } catch (error: any) {
    console.error("Error generating email:", error);
    res.status(500).json({ error: error.message || "Failed to generate email" });
  }
});

// Vite middleware setup
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
