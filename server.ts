import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));

const PORT = 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Convert PCM raw bytes to a valid WAV file buffer
function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitDepth = 16): Buffer {
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * numChannels * (bitDepth / 8), 28);
  header.writeUInt16LE(numChannels * (bitDepth / 8), 32);
  header.writeUInt16LE(bitDepth, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

// TTS endpoint using gemini-3.1-flash-tts-preview
app.post("/api/tts", async (req, res) => {
  try {
    const { text, mode = "single", voice = "Kore", speakers } = req.body;
    if (!text) {
      return res.status(400).json({ error: "Text prompt is required" });
    }

    const ai = getAiClient();

    let config: any = {
      responseModalities: [Modality.AUDIO],
    };

    if (mode === "multi" && Array.isArray(speakers) && speakers.length >= 2) {
      const validSpeakers = speakers.slice(0, 2);
      config.speechConfig = {
        multiSpeakerVoiceConfig: {
          speakerVoiceConfigs: validSpeakers.map((s: any) => ({
            speaker: s.speaker,
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: s.voice || "Kore" },
            },
          })),
        },
      };
    } else {
      config.speechConfig = {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voice || "Kore" },
        },
      };
    }

    let response: any;
    let attempts = 0;
    const maxAttempts = 3;
    while (attempts < maxAttempts) {
      try {
        attempts++;
        response = await ai.models.generateContent({
          model: "gemini-3.1-flash-tts-preview",
          contents: [{ parts: [{ text }] }],
          config,
        });
        break; // Success
      } catch (err: any) {
        const isQuotaOrBusy =
          err?.status === 503 ||
          err?.code === 503 ||
          err?.status === 429 ||
          err?.code === 429 ||
          err?.message?.includes("429") ||
          err?.message?.includes("503") ||
          err?.message?.includes("RESOURCE_EXHAUSTED") ||
          err?.message?.includes("UNAVAILABLE") ||
          err?.message?.includes("high demand");

        if (isQuotaOrBusy && attempts < maxAttempts) {
          const delay = attempts * 2500;
          console.warn(`TTS rate limit / busy on attempt ${attempts}/${maxAttempts}. Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        } else {
          if (err?.message?.includes("RESOURCE_EXHAUSTED") || err?.message?.includes("429") || err?.status === 429) {
            throw new Error("Đã vượt quá giới hạn gọi TTS (Rate limit/Quota). Vui lòng chờ 15-20 giây rồi thử lại.");
          }
          throw err;
        }
      }
    }

    const candidate = response.candidates?.[0];
    const part = candidate?.content?.parts?.[0];
    const base64Audio = part?.inlineData?.data;

    if (!base64Audio) {
      return res.status(500).json({ error: "No audio stream returned from Gemini TTS" });
    }

    const rawPcmBuffer = Buffer.from(base64Audio, "base64");
    const wavBuffer = pcmToWav(rawPcmBuffer, 24000, 1, 16);
    const wavBase64 = wavBuffer.toString("base64");

    return res.json({
      audioDataUrl: `data:audio/wav;base64,${wavBase64}`,
      mimeType: "audio/wav",
    });
  } catch (error: any) {
    console.error("TTS API Error:", error);
    const isRateLimit =
      error?.status === 429 ||
      error?.code === 429 ||
      error?.message?.includes("429") ||
      error?.message?.includes("RESOURCE_EXHAUSTED");
    return res.status(isRateLimit ? 429 : 500).json({
      error: error.message || "Failed to generate TTS audio",
    });
  }
});

// Endpoint to generate custom listening tests
app.post("/api/generate-listening", async (req, res) => {
  try {
    const { topic = "General Everyday Life", difficulty = "Intermediate" } = req.body;
    const ai = getAiClient();

    const prompt = `Create a Cambridge / IELTS style listening comprehension Section with 5 short conversations (Questions 1 to 5).
Topic focus: ${topic}. Difficulty level: ${difficulty}.

Return strict JSON with this schema:
{
  "sectionTitle": "Section B Listening Practice: ${topic}",
  "instructions": "You will hear five short conversations. Listen carefully and write a word or a number for each answer.",
  "conversations": [
    {
      "questionNumber": 1,
      "questionText": "What time will the train leave?",
      "speakerA": "Excuse me, does the train leave at three o'clock?",
      "speakerB": "It was scheduled for three, but it's delayed by twenty minutes. So it leaves at three twenty.",
      "dialogue": "A: Excuse me, does the train leave at three o'clock?\\nB: It was scheduled for three, but it's delayed by twenty minutes. So it leaves at three twenty.",
      "acceptedAnswers": ["3:20", "three twenty", "3.20", "3 20"],
      "explanation": "The train was delayed by 20 minutes from 3:00, making the departure time 3:20."
    }
  ]
}
Generate 5 complete, distinct questions with realistic distractors (numbers, dates, times, locations, quantities). Make sure Speaker A and Speaker B dialogs are clear.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response text from Gemini");

    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Generate Listening Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate listening test" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
