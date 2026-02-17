
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeDocumentContent(fileName: string, contentSnippet: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a legal document notary assistant. Analyze the following document snippet and provide metadata.
      FileName: ${fileName}
      Snippet: ${contentSnippet}
      
      Extract the document title, a concise 2-sentence summary, the primary parties involved, and a general category (e.g., Contract, ID, Statement, Legal, Personal).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            parties: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            category: { type: Type.STRING }
          },
          required: ["title", "summary", "parties", "category"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini analysis failed", error);
    return {
      title: fileName,
      summary: "Manual entry: Automatic analysis unavailable.",
      parties: ["Unknown"],
      category: "Uncategorized"
    };
  }
}
