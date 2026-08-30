import { AIProvider, NormalizedResponse } from "../providers/base";
import { GeminiProvider } from "../providers/gemini";
import { GroqProvider } from "../providers/groq";
import { MistralProvider } from "../providers/mistral";
import { OpenRouterProvider } from "../providers/openrouter";
import { NvidiaProvider } from "../providers/nvidia";

export class AIOrchestrator {
  private allProviders: AIProvider[];

  constructor() {
    this.allProviders = [
      new GeminiProvider(),
      new GroqProvider(),
      new MistralProvider(),
      new OpenRouterProvider(),
      new NvidiaProvider()
    ];
  }

  // Uses classification tags (e.g. ["DSA", "Hard", "MCQ", "Easy"]) to route
  routeProviders(classification: string[] = []): AIProvider[] {
    const classStr = classification.join(" ").toLowerCase();
    const isHard = classStr.includes("hard") || classStr.includes("advanced");
    const isCoding = classStr.includes("dsa") || classStr.includes("coding") || classStr.includes("sql");
    const isEasy = classStr.includes("easy") || classStr.includes("simple");

    let numModels = 3; // Default
    
    if (isHard || isCoding) {
      numModels = 5; // Run all for hard or coding
    } else if (isEasy) {
      numModels = 2; // Only need 2 for easy
    }

    // Always include Gemini and Groq (fast/reliable), then Mistral, then OpenRouter, then Nvidia
    return this.allProviders.slice(0, numModels);
  }

  async runParallel(prompt: string, classification: string[] = []): Promise<NormalizedResponse[]> {
    const selectedProviders = this.routeProviders(classification);
    
    const promises = selectedProviders.map(provider => {
      let defaultModelId = "";
      if (provider.providerName === "Gemini") defaultModelId = "gemini-3.1-flash-lite";
      if (provider.providerName === "Groq") defaultModelId = "openai/gpt-oss-120b";
      if (provider.providerName === "Mistral") defaultModelId = "mistral-small-latest";
      if (provider.providerName === "OpenRouter") defaultModelId = "anthropic/claude-sonnet-5";
      if (provider.providerName === "NVIDIA") defaultModelId = "meta/llama-3.2-11b-vision-instruct";
      
      const timeoutPromise = new Promise<NormalizedResponse>((resolve) => {
        setTimeout(() => resolve({
          provider: provider.providerName,
          model: defaultModelId,
          answer: "",
          reasoningSummary: "",
          candidateCode: "",
          confidence: 0,
          error: "Timeout after 30s"
        }), 30000);
      });

      return Promise.race([provider.generateText(prompt, defaultModelId), timeoutPromise]);
    });

    return await Promise.all(promises);
  }
}
