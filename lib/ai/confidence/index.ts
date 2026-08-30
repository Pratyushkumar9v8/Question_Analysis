import { ConsensusResult } from "../consensus";
import { JudgeVerdict } from "../judge";

export interface ConfidenceEvidence {
  label: string;
  passed: boolean;
}

export interface ConfidenceResult {
  score: number;
  evidence: ConfidenceEvidence[];
}

export class ConfidenceEngine {
  evaluate(
    consensus: ConsensusResult | null,
    judgeVerdict: JudgeVerdict | null,
    extractionConfidence: number = 95 // Default placeholder until extraction provides it
  ): ConfidenceResult {
    let score = 0;
    const evidence: ConfidenceEvidence[] = [];

    // 1. Extraction Confidence
    evidence.push({
      label: `Extraction confidence is high (${extractionConfidence}%)`,
      passed: extractionConfidence > 80
    });
    score += extractionConfidence > 80 ? 20 : 5;

    // 2. Consensus Agreement
    if (consensus) {
      const agreePct = Math.round(consensus.agreementRatio * 100);
      evidence.push({
        label: `${agreePct}% model agreement`,
        passed: consensus.agreementRatio >= 0.5
      });
      score += consensus.agreementRatio >= 0.66 ? 40 : (consensus.agreementRatio >= 0.5 ? 20 : 0);

      evidence.push({
        label: consensus.hasDisagreement ? "Meaningful disagreements detected" : "No meaningful contradictions found",
        passed: !consensus.hasDisagreement
      });
      if (!consensus.hasDisagreement) score += 20;
    }

    // 3. AI Judge 
    if (judgeVerdict) {
      evidence.push({
        label: `AI Judge resolved conflicts with ${judgeVerdict.confidence}% confidence`,
        passed: judgeVerdict.confidence >= 80
      });
      score += judgeVerdict.confidence >= 80 ? 20 : (judgeVerdict.confidence >= 50 ? 10 : 0);
    } else if (consensus && !consensus.hasDisagreement) {
      // Free points if Judge wasn't needed
      score += 20;
    }

    // Since verification (code tests, SQL, etc.) isn't implemented yet, 
    // we cap the current score based on max possible (100).
    score = Math.min(Math.max(score, 0), 100);

    return {
      score,
      evidence
    };
  }
}
