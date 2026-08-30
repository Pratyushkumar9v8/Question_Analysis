import { AIProvider, NormalizedResponse } from "./base";
import { GoogleGenAI } from "@google/genai";

export class GeminiProvider implements AIProvider {
  providerName = "Gemini";
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async generateText(prompt: string, modelId: string = "gemini-3.1-flash-lite"): Promise<NormalizedResponse> {
    const startTime = Date.now();
    try {
      const response = await this.ai.models.generateContent({
        model: modelId,
        contents: prompt,
        config: {
          systemInstruction: "You are an expert competitive programmer. Solve the problem, explain reasoning, and provide the solution in a markdown code block. Output a structured format: First the reasoning, then the code block.",
        }
      });
      
      const timeElapsed = ((Date.now() - startTime) / 1000).toFixed(1) + "s";
      const text = response.text || "";
      
      const codeMatch = text.match(/```(?:cpp|python|java|javascript|typescript|c|go|rust|cs|php)\n([\s\S]*?)```/);
      const candidateCode = codeMatch ? codeMatch[1].trim() : "";
      
      return {
        provider: this.providerName,
        model: modelId,
        answer: text,
        reasoningSummary: text.replace(/```(?:cpp|python|java|javascript|typescript|c|go|rust|cs|php)\n([\s\S]*?)```/g, "").trim().substring(0, 500) + "...",
        candidateCode,
        confidence: 90, // mock confidence
        timeElapsed
      };
    } catch (error: any) {
      return {
        provider: this.providerName,
        model: modelId,
        answer: "",
        reasoningSummary: "",
        candidateCode: "",
        confidence: 0,
        error: error.message || "Failed",
      };
    }
  }
}
