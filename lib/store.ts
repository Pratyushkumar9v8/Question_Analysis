import { create } from 'zustand'

export interface ExtractedData {
  problemStatement: string;
  constraints: string[];
  inputOutput: string;
  options: string[];
  classification: string[];
}

export interface SolverState {
  status: 'idle' | 'solving' | 'completed' | 'error';
  reasoning: string;
  code: string;
  error?: string;
  timeElapsed?: string;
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
    reasoning: '',
    code: '',
  },
  setSolverState: (state) => set((prev) => ({ 
    solverState: { ...prev.solverState, ...state } 
  })),
}))
