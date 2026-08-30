import { NormalizedResponse } from "../providers/base";
import { GoogleGenAI, Type } from "@google/genai";
import { ConsensusResult } from "../consensus";
import { ExtractedData } from "@/lib/store";

export interface JudgeVerdict {
  selectedAnswer: string;
  confidence: number;
  reason: string;
  rejectedCandidates: string[];
  uncertainties: string[];
}

export class AIJudge {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async evaluate(
    question: string,
    extractedData: ExtractedData,
    responses: NormalizedResponse[],
    consensus: ConsensusResult
  ): Promise<JudgeVerdict | null> {
    
    // Only run judge if there is meaningful disagreement
    if (!consensus.hasDisagreement) {
      return null;
    }

    const payload = responses.map(r => ({
      provider: r.provider,
      answer: r.candidateCode ? "CODE_PROVIDED" : r.answer.substring(0, 500),
      reasoning: r.reasoningSummary
    }));

    const prompt = `You are an AI Critic/Judge. The independent reasoning models have produced conflicting answers for the following question.
Original Question: "${question}"

Structured Data:
Constraints: ${extractedData.constraints.join(", ")}
Input/Output: ${extractedData.inputOutput}

Model Responses:
${JSON.stringify(payload, null, 2)}

Consensus Analysis found disagreements: ${consensus.disagreementReason}
Conflicts: ${consensus.reasoningConflicts.join(" | ")}

Evaluate the responses based on correctness, assumptions, constraint satisfaction, and logical consistency.
Output a structured verdict picking the best answer or approach, and explaining why the others are wrong. Do not expose your own chain-of-thought, just the concise final verdict.

Fields:
1. 'selectedAnswer': The chosen correct approach or answer from the candidates.
2. 'confidence': A number from 0 to 100 indicating confidence in this verdict.
3. 'reason': Concise explanation of why this answer is correct and satisfies the constraints.
4. 'rejectedCandidates': Brief list of why the other candidates were rejected.
5. 'uncertainties': Any remaining edge cases or ambiguities in the chosen answer.`;

    try {
      const apiCall = this.ai.models.generateContent({
        model: "gemini-3.1-pro", // use a stronger model for judgement
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              selectedAnswer: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              reason: { type: Type.STRING },
              rejectedCandidates: { type: Type.ARRAY, items: { type: Type.STRING } },
              uncertainties: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["selectedAnswer", "confidence", "reason", "rejectedCandidates", "uncertainties"]
          }
        }
      });

      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 20000));
      const response = await Promise.race([apiCall, timeoutPromise]) as any;

      if (response.text) {
        return JSON.parse(response.text) as JudgeVerdict;
      }
    } catch (error) {
      console.error("AI Judge error:", error);
    }
    
    return null;
  }
}
