import { GoogleGenAI, Type } from "@google/genai";
import type { GeminiAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeImage(
  base64Image: string,
  mimeType = "image/jpeg",
) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-latest",
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
          {
            text: 'Analyze this image of a bus shelter. Are the lights in the ceiling turned on? Output strictly valid JSON with this structure: { "lightsOn": boolean, "confidence": number, "explanation": "Brief reason" }',
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          lightsOn: { type: Type.BOOLEAN },
          confidence: { type: Type.NUMBER },
          explanation: { type: Type.STRING },
        },
        required: ["lightsOn", "confidence", "explanation"],
      },
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  return JSON.parse(text) as GeminiAnalysis;
}
