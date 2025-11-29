import { GoogleGenAI } from "@google/genai";

// Helper to remove header from base64 if present
const cleanBase64 = (dataUrl: string) => {
  return dataUrl.split(',')[1];
};

export const analyzeSketch = async (sketchDataUrl: string, promptText: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set the API_KEY environment variable.");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // We use gemini-2.5-flash for fast multimodal analysis
    const model = 'gemini-2.5-flash';
    
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: cleanBase64(sketchDataUrl)
      }
    };

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
            imagePart,
            { text: promptText || "Analyze this pencil sketch. What is the subject and what artistic improvements would you suggest?" }
        ]
      }
    });

    return response.text || "No analysis available.";

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to analyze image with AI.");
  }
};