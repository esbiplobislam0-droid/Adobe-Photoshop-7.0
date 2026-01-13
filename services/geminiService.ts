
import { GoogleGenAI } from "@google/genai";
import { ManifestData } from "../types";

const MODEL_NAME = 'gemini-3-flash-preview';

export const analyzeManifestWithAI = async (manifest: ManifestData, userQuery: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const manifestSummary = manifest.files.map(f => ({
    name: f.name,
    format: f.format,
    size: f.size
  }));

  const systemInstruction = `
    You are an expert digital archivist specializing in legacy software preservation.
    You are helping a user explore a software manifest.
    Current Manifest Summary: ${JSON.stringify(manifestSummary.slice(0, 50))}... 
    Total Files: ${manifest.files.length}
    Total Size: ${manifest.totalSize} bytes.
    
    Answer questions about the contents, file formats, potential usage of this software, and whether it looks like a complete package.
    Be professional, helpful, and provide technical context where necessary.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: userQuery,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error: Failed to connect to the AI service. Please check your network or try again later.";
  }
};
