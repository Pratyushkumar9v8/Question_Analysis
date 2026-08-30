import { create } from 'zustand'

export interface ExtractedData {
  problemStatement: string;
  constraints: string[];
  inputOutput: string;
  options: string[];
  classification: string[];
}

export interface ModelResponse {
  provider: string;
  model: string;
  answer: string;
  reasoningSummary: string;
  candidateCode: string;
  confidence: number;
  timeElapsed?: string;
  error?: string;
}

export interface ConsensusResult {
  majorityAnswer: string;
  agreementRatio: number;
  hasDisagreement: boolean;
  disagreementReason: string;
  candidateGroups: { answer: string; count: number; models: string[] }[];
  reasoningConflicts: string[];
}

export interface JudgeVerdict {
  selectedAnswer: string;
  confidence: number;
  reason: string;
  rejectedCandidates: string[];
  uncertainties: string[];
}

export interface ConfidenceEvidence {
  label: string;
  passed: boolean;
}

export interface ConfidenceResult {
  score: number;
  evidence: ConfidenceEvidence[];
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  type: string;
  isHidden: boolean;
}

export interface ExecutionResult {
  test: TestCase;
  passed: boolean;
  actualOutput: string;
  memory: number;
  time: number;
  error?: string;
  status: "Passed" | "Failed" | "Compilation Error" | "Runtime Error" | "Time Limit Exceeded" | "Memory Limit Exceeded";
}

export interface CandidateExecution {
  provider: string;
  code: string;
  results: ExecutionResult[];
  overallStatus: "Passed" | "Failed";
}

export interface SolverState {
  status: 'idle' | 'solving' | 'completed' | 'error';
  responses: ModelResponse[];
  consensus?: ConsensusResult;
  judgeVerdict?: JudgeVerdict;
  confidenceResult?: ConfidenceResult;
  executionResults?: ExecutionResult[];
  candidateExecutions?: CandidateExecution[];
  error?: string;
  reasoning: string;
  code: string;
}

interface AppState {
  extractedData: ExtractedData | null;
  setExtractedData: (data: ExtractedData | null) => void;
  solverState: SolverState;
  setSolverState: (state: Partial<SolverState>) => void;
}

export const useAppStore = create<AppState>((set) => ({
  extractedData: null,
  setExtractedData: (data) => set({ extractedData: data }),
  solverState: {
    status: 'idle',
    responses: [],
    reasoning: '',
    code: '',
  },
  setSolverState: (state) => set((prev) => ({ 
    solverState: { ...prev.solverState, ...state } 
  })),
}))
