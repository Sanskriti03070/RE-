// ─────────────────────────────────────────────────────────────────
//  server.js — FIXED GEMINI + ML API SERVER
// ─────────────────────────────────────────────────────────────────

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import fetch from "node-fetch";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const API_KEY = process.env.GEMINI_API_KEY;

// 🔍 Debug (remove later if you want)
console.log("🔑 Gemini API Key Loaded:", API_KEY ? "YES" : "NO");

// ── Helper: load ML output JSON files ────────────────────────────
function loadML(filename) {
  try {
    const filePath = join(__dirname, "../ml/output", filename);
    return JSON.parse(readFileSync(filePath, "utf-8"));
  } catch (err) {
    console.error(`❌ Error loading ${filename}:`, err.message);
    return null;
  }
}

// ── Gemini Chat Route ────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, system } = req.body;

    if (!API_KEY) {
      return res.status(500).json({
        error: "Missing GEMINI_API_KEY in .env file",
      });
    }

    // Convert chat messages to Gemini format
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents,
        system_instruction: system
          ? { parts: [{ text: system }] }
          : undefined,
        generationConfig: {
          maxOutputTokens: 1000,
        },
      }),
    });

    const data = await response.json();

    // 🔥 Improved error logging
    if (!response.ok) {
      console.error("❌ Gemini API Error:");
      console.error("Status:", response.status);
      console.error("Details:", JSON.stringify(data, null, 2));

      return res.status(response.status).json({
        error: data?.error?.message || "Gemini API failed",
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "⚠️ No response from AI";

    res.json({ reply });
  } catch (error) {
    console.error("❌ Chat route error:", error);
    res.status(500).json({
      error: "Server error while contacting AI",
    });
  }
});

// ── ML Results Endpoints ─────────────────────────────────────────
app.get("/api/ml/predictions", (req, res) => {
  res.json(loadML("predictions.json") || []);
});

app.get("/api/ml/feature-importance", (req, res) => {
  res.json(loadML("feature_importance.json") || []);
});

app.get("/api/ml/clusters", (req, res) => {
  res.json(loadML("clusters.json") || []);
});

app.get("/api/ml/summary", (req, res) => {
  res.json(loadML("summary.json") || {});
});

// ── Start Server ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});