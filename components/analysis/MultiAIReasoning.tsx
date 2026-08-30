"use client"
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Progress } from "@/components/ui/Progress"
import { useAppStore } from "@/lib/store"
import { useMemo } from "react"

export function MultiAIReasoning() {
  const solverState = useAppStore(state => state.solverState);
  const extractedData = useAppStore(state => state.extractedData);
  
  const expectedProviders = useMemo(() => {
    const classStr = (extractedData?.classification || []).join(" ").toLowerCase();
    const isHard = classStr.includes("hard") || classStr.includes("advanced");
    const isCoding = classStr.includes("dsa") || classStr.includes("coding") || classStr.includes("sql");
    const isEasy = classStr.includes("easy") || classStr.includes("simple");

    let numModels = 3;
    if (isHard || isCoding) numModels = 5;
    else if (isEasy) numModels = 2;

    const all = [
      { provider: "Gemini", model: "gemini-3.1-flash-lite", status: "solving" },
      { provider: "Groq", model: "llama-3.3-70b-versatile", status: "solving" },
      { provider: "Mistral", model: "mistral-large-latest", status: "solving" },
      { provider: "OpenRouter", model: "anthropic/claude-3.5-sonnet", status: "solving" },
      { provider: "NVIDIA", model: "meta/llama-3.1-405b-instruct", status: "solving" }
    ];
    
    return all.slice(0, Math.min(numModels, 5));
  }, [extractedData]);

  const renderModels = solverState.status === 'solving' && (!solverState.responses || solverState.responses.length === 0) 
    ? expectedProviders
    : solverState.responses || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">Multi-AI Reasoning</h2>
          <p className="text-sm text-zinc-400">Multiple independent models are autonomously solving the extracted problem.</p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {renderModels.map((m: any, i) => {
          const isSolving = solverState.status === 'solving' || (m.status === 'solving');
          const isError = solverState.status === 'error' || m.error;
          const isCompleted = solverState.status === 'completed' && !m.error;
          
          return (
            <Card key={i} className={`border-zinc-800 bg-zinc-950/50 flex flex-col`}>
              <CardHeader className="pb-3 border-b border-zinc-800/50">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base text-white">{m.provider}</CardTitle>
                    <p className="text-xs text-zinc-500">{m.model}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    {isSolving ? (
                      <span className="text-blue-400 flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Thinking...</span>
                    ) : isCompleted ? (
                      <span className="text-green-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> {m.timeElapsed || 'Done'}</span>
                    ) : isError ? (
                      <span className="text-red-400 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Error</span>
                    ) : (
                      <span className="text-zinc-500">Waiting...</span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4 flex-1 flex flex-col">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-1.5 text-xs">
                    <span className="text-zinc-500">Confidence</span>
                    <span className="text-white">{isCompleted ? `${m.confidence || 90}%` : '---'}</span>
                  </div>
                  <Progress value={isCompleted ? (m.confidence || 90) : isSolving ? 45 : 0} className="h-1.5" />
                </div>
                
                <div className="flex-1">
                  <p className="text-xs text-zinc-400 mb-2">Reasoning Summary</p>
                  <div className="bg-zinc-900/50 p-3 rounded border border-zinc-800 h-48 overflow-y-auto">
                    <p className="text-sm text-zinc-300 whitespace-pre-wrap font-mono text-xs">
                      {isSolving ? "Connecting to provider...\nAnalyzing constraints..." :
                       isError ? (m.error || solverState.error) :
                       m.reasoningSummary ? m.reasoningSummary : "Awaiting problem extraction..."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  )
}
