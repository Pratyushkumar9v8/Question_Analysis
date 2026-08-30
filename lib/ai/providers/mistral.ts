import { AIProvider, NormalizedResponse } from "./base";

export class MistralProvider implements AIProvider {
  providerName = "Mistral";

  async generateText(prompt: string, modelId: string = "mistral-small-latest"): Promise<NormalizedResponse> {
    const startTime = Date.now();
    try {
      const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.MISTRAL_API_KEY}`
        },
        body: JSON.stringify({
          model: modelId,
          messages: [
            { role: "system", content: "You are an expert competitive programmer. Solve the problem, explain reasoning, and provide the solution in a markdown code block." },
            { role: "user", content: prompt }
          ],
          temperature: 0.1
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Mistral API error ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const text = data.choices?.[0]?.message?.content || "";
      const timeElapsed = ((Date.now() - startTime) / 1000).toFixed(1) + "s";
      
      const codeMatch = text.match(/```(?:cpp|python|java|javascript|typescript|c|go|rust|cs|php)\n([\s\S]*?)```/);
      const candidateCode = codeMatch ? codeMatch[1].trim() : "";
      
      return {
        provider: this.providerName,
        model: modelId,
        answer: text,
        reasoningSummary: text.replace(/```(?:cpp|python|java|javascript|typescript|c|go|rust|cs|php)\n([\s\S]*?)```/g, "").trim().substring(0, 500) + "...",
        candidateCode,
        confidence: 90,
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
