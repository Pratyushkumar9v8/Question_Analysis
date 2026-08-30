"use client"
import { useEffect, use, useRef } from "react"
import { useAppStore } from "@/lib/store"
import { AnalysisPipeline } from "@/components/analysis/AnalysisPipeline"
import { ExtractionPanel } from "@/components/analysis/ExtractionPanel"
import { MultiAIReasoning } from "@/components/analysis/MultiAIReasoning"
import { VerificationPanel } from "@/components/analysis/VerificationPanel"
import { CodeExecution } from "@/components/analysis/CodeExecution"
import { FinalAnswer } from "@/components/analysis/FinalAnswer"
import { ConsensusPanel } from "@/components/analysis/ConsensusPanel"
import { JudgePanel } from "@/components/analysis/JudgePanel"
import { Button } from "@/components/ui/Button"
import { ArrowLeft, Share, MoreHorizontal } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function AnalysisWorkspace({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const extractedData = useAppStore(state => state.extractedData);
  const setExtractedData = useAppStore(state => state.setExtractedData);
  const solverState = useAppStore(state => state.solverState);
  const setSolverState = useAppStore(state => state.setSolverState);
  const solveInitiated = useRef(false);

  useEffect(() => {
    if (unwrappedParams.id !== 'new' && (!extractedData || solverState.status === 'idle')) {
      // Fetch from history
      const fetchHistory = async () => {
        try {
          const res = await fetch(`/api/history/${unwrappedParams.id}`);
          if (res.ok) {
            const data = await res.json();
            setExtractedData({
              problemStatement: data.problemStatement,
              constraints: data.constraints,
              inputOutput: data.inputOutput,
              options: data.options,
              classification: data.classification
            });
            setSolverState({ 
              status: 'completed', 
              reasoning: data.reasoning, 
              code: data.code,
              responses: data.modelResponses || [],
              consensus: data.consensusResult || undefined,
              judgeVerdict: data.judgeVerdict || undefined,
              confidenceResult: data.confidenceResult || undefined
            });
          } else {
            setSolverState({ status: 'error', error: "Analysis not found" });
          }
        } catch (e: any) {
          setSolverState({ status: 'error', error: e.message });
        }
      };
      fetchHistory();
    }
  }, [unwrappedParams.id, extractedData, solverState.status, setExtractedData, setSolverState]);

  useEffect(() => {
    if (unwrappedParams.id === 'new' && extractedData && solverState.status === 'idle' && !solveInitiated.current) {
      solveInitiated.current = true;
      const solve = async () => {
        setSolverState({ status: 'solving', responses: [] });
        
        const prompt = `Solve this coding problem conceptually and provide the solution code.
Problem Statement: ${extractedData.problemStatement}
Constraints: ${extractedData.constraints.join(", ")}
Input/Output: ${extractedData.inputOutput}`;

        try {
          const res = await fetch("/api/solve/job", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt, extractedData })
          });
          const data = await res.json();
          if (res.ok && data.jobId) {
            
            // Poll for job status
            const pollInterval = setInterval(async () => {
              const statusRes = await fetch(`/api/solve/job/${data.jobId}`);
              if (statusRes.ok) {
                const statusData = await statusRes.json();
                
                if (statusData.status === 'completed') {
                  clearInterval(pollInterval);
                  
                  const r = statusData.result;
                  setSolverState({ 
                    status: 'completed', 
                    reasoning: r.reasoning || "", 
                    code: r.code || "",
                    responses: r.responses || [],
                    consensus: r.consensus || undefined,
                    judgeVerdict: r.judgeVerdict || undefined,
                    confidenceResult: r.confidenceResult || undefined
                  });

                  // Save to history
                  const saveRes = await fetch("/api/history", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...extractedData,
                      reasoning: r.reasoning || "",
                      code: r.code || "",
                      modelResponses: r.responses || [],
                      consensusResult: r.consensus || null,
                      judgeVerdict: r.judgeVerdict || null,
                      confidenceResult: r.confidenceResult || null
                    })
                  });
                  
                  if (saveRes.ok) {
                    const savedData = await saveRes.json();
                    router.replace(`/analysis/${savedData.id}`);
                  }
                } else if (statusData.status === 'error') {
                  clearInterval(pollInterval);
                  setSolverState({ status: 'error', error: statusData.error || "Failed to solve" });
                }
              }
            }, 2000);

          } else {
            setSolverState({ status: 'error', error: data.error || "Failed to initiate solve job" });
          }
        } catch (e: any) {
          setSolverState({ status: 'error', error: e.message });
        }
      };
      
      solve();
    }
  }, [unwrappedParams.id, extractedData, solverState.status, setSolverState, router]);

  return (
    <div className="flex h-full overflow-hidden">
      
      {/* Left Sidebar - Pipeline */}
      <div className="w-48 flex-shrink-0 border-r border-zinc-800 bg-zinc-950/30 overflow-y-auto p-4 hidden lg:block">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-6">Analysis Pipeline</h3>
        <AnalysisPipeline />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-4 px-6 border-b border-zinc-800 bg-black/80 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-zinc-500 hover:text-white transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-semibold text-white">AI Analysis Workspace</h1>
                <span className="text-xs text-zinc-500 font-mono bg-zinc-900 px-2 py-0.5 rounded">#{unwrappedParams.id || '1042'}</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-blue-400 font-medium">
                {solverState.status === 'solving' && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                )}
                {solverState.status === 'solving' ? 'Multiple AIs are solving...' : 
                 solverState.status === 'completed' ? 'Processing verification...' : 'Ready'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden sm:flex h-8 gap-2">
              <Share className="h-3 w-3" /> Share
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Workspace Content */}
        <div className="max-w-6xl mx-auto p-6 space-y-12 pb-24">
          
          <section className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-zinc-900 text-xs">1</span>
              Question Extraction
            </div>
            <ExtractionPanel />
          </section>

          <section className="space-y-4 pt-8 border-t border-zinc-800/50">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-zinc-900 text-xs">2</span>
              Multi-Model AI Reasoning
            </div>
            <MultiAIReasoning />
          </section>

          <section className="space-y-4 pt-8 border-t border-zinc-800/50">
            <div className="flex items-center gap-2 text-sm font-medium text-purple-400">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-purple-900/50 text-xs">3</span>
              Consensus Engine
            </div>
            <ConsensusPanel />
          </section>

          <section className="space-y-4 pt-8 border-t border-zinc-800/50">
            <div className="flex items-center gap-2 text-sm font-medium text-red-400">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-red-900/50 text-xs">4</span>
              AI Judge (Critic)
            </div>
            <JudgePanel />
          </section>

          <section className="space-y-4 pt-8 border-t border-zinc-800/50">
            <div className="flex items-center gap-2 text-sm font-medium text-blue-400">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-blue-900/50 text-xs">5</span>
              Code Editor & Execution
            </div>
            <div className="grid lg:grid-cols-[220px_1fr] gap-6">
              <VerificationPanel />
              <CodeExecution />
            </div>
          </section>

          <section className="space-y-4 pt-8 border-t border-zinc-800/50">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
              <span className="flex items-center justify-center h-6 w-6 rounded-full bg-zinc-900 text-xs">6</span>
              Final Verdict
            </div>
            <FinalAnswer />
          </section>

        </div>
      </div>
    </div>
  )
}
