import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeImage(
  base64Image: string,
  mimeType = "image/jpeg",
): Promise<GeminiAnalysis> {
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
  return JSON.parse(text);
}

export async function imageToBase64(url: string): Promise<string> {
  const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
  const response = await fetch(proxyUrl);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      resolve(base64.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
