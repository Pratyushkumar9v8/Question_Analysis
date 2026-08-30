import { NormalizedResponse } from "../providers/base";
import { GoogleGenAI, Type } from "@google/genai";

export interface CandidateGroup {
  answer: string;
  count: number;
  models: string[];
}

export interface ConsensusResult {
  majorityAnswer: string;
  agreementRatio: number;
  hasDisagreement: boolean;
  disagreementReason: string;
  candidateGroups: CandidateGroup[];
  reasoningConflicts: string[];
}

export class ConsensusEngine {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async evaluate(question: string, responses: NormalizedResponse[]): Promise<ConsensusResult> {
    if (!responses || responses.length === 0) {
      return {
        majorityAnswer: "None",
        agreementRatio: 0,
        hasDisagreement: false,
        disagreementReason: "",
        candidateGroups: [],
        reasoningConflicts: []
      };
    }

    if (responses.length === 1) {
      const only = responses[0];
      return {
        majorityAnswer: only.candidateCode ? "CODE_PROVIDED" : only.answer.substring(0, 200),
        agreementRatio: 1,
        hasDisagreement: false,
        disagreementReason: "",
        candidateGroups: [
          {
            answer: only.candidateCode ? "CODE_PROVIDED" : only.answer.substring(0, 200),
            count: 1,
            models: [only.provider]
          }
        ],
        reasoningConflicts: []
      };
    }

    const payload = responses.map(r => ({
      provider: r.provider,
      answer: r.candidateCode ? "CODE_PROVIDED" : r.answer.substring(0, 500),
      reasoning: r.reasoningSummary,
      code: r.candidateCode
    }));

    const prompt = `Analyze these AI model responses for the following question:
Question: "${question}"

Responses:
${JSON.stringify(payload, null, 2)}

Determine if there is a consensus. For coding questions, different algorithms (e.g., BFS vs DFS) that solve the same problem are considered "different approaches" but not necessarily contradictions. Different time complexities claimed for the same problem might be a disagreement. For MCQs, different options are contradictions.

Extract:
1. 'majorityAnswer': A brief description of the most common answer or approach.
2. 'agreementRatio': Number between 0 and 1 indicating how many models agree.
3. 'hasDisagreement': boolean. True if there are meaningful contradictions.
4. 'disagreementReason': string. e.g., 'Contradictory answer', 'Different approach', 'Complexity mismatch', or empty if none.
5. 'candidateGroups': Group the models by their proposed answer/approach.
6. 'reasoningConflicts': Array of strings describing any conflicts in their reasoning or assumptions.`;

    try {
      const apiCall = this.ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              majorityAnswer: { type: Type.STRING },
              agreementRatio: { type: Type.NUMBER },
              hasDisagreement: { type: Type.BOOLEAN },
              disagreementReason: { type: Type.STRING },
              candidateGroups: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    answer: { type: Type.STRING },
                    count: { type: Type.NUMBER },
                    models: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["answer", "count", "models"]
                }
              },
              reasoningConflicts: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["majorityAnswer", "agreementRatio", "hasDisagreement", "disagreementReason", "candidateGroups", "reasoningConflicts"]
          }
        }
      });
      
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 15000));
      const response = await Promise.race([apiCall, timeoutPromise]) as any;

      if (response.text) {
        return JSON.parse(response.text) as ConsensusResult;
      }
    } catch (error) {
      console.error("Consensus engine error:", error);
    }
    
    // Fallback if API fails
    return {
      majorityAnswer: "Unknown",
      agreementRatio: 0,
      hasDisagreement: true,
      disagreementReason: "Consensus evaluation failed",
      candidateGroups: [],
      reasoningConflicts: []
    };
  }
}
