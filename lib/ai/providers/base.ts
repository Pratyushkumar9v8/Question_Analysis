export interface NormalizedResponse {
  provider: string;
  model: string;
  answer: string;
  reasoningSummary: string;
  candidateCode: string;
  confidence: number;
  timeElapsed?: string;
  error?: string;
}

export interface AIProvider {
  providerName: string;
  generateText(prompt: string, modelId: string): Promise<NormalizedResponse>;
}
