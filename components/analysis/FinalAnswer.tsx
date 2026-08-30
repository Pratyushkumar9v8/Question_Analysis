"use client"
import { CheckCircle2, ChevronRight, XCircle } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { useAppStore } from "@/lib/store"

export function FinalAnswer() {
  const solverState = useAppStore(state => state.solverState);
  
  if (solverState.status === 'idle') return null;

  const confidenceResult = solverState.confidenceResult;
  const isSolving = solverState.status === 'solving';
  const judgeVerdict = solverState.judgeVerdict;
  const consensus = solverState.consensus;
  
  // Decide the final answer to display
  let finalAnswerText = "Awaiting final analysis...";
  if (!isSolving) {
    if (judgeVerdict) {
      finalAnswerText = judgeVerdict.selectedAnswer;
    } else if (consensus && !consensus.hasDisagreement) {
      finalAnswerText = consensus.majorityAnswer;
    } else if (solverState.responses && solverState.responses.length > 0) {
      finalAnswerText = solverState.responses[0].answer.substring(0, 300) + "...";
    }
  }

  return (
    <Card className="border-green-900/30 bg-green-950/10">
      <CardHeader className="pb-3 border-b border-green-900/20">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-base text-green-400 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" /> Verified Final Answer
            </CardTitle>
          </div>
          {isSolving && <span className="text-xs text-zinc-500 animate-pulse">Computing final verdict...</span>}
        </div>
      </CardHeader>
      
      <CardContent className="pt-6">
        {isSolving ? (
           <div className="h-32 flex items-center justify-center text-sm text-zinc-500">
             Awaiting evaluation...
           </div>
        ) : (
          <div className="space-y-8">
            <div>
              <p className="text-sm font-medium text-zinc-400 mb-2 uppercase tracking-wider">Final Answer</p>
              <div className="bg-zinc-900/50 p-4 rounded-lg border border-green-900/30 text-white font-medium text-lg leading-relaxed shadow-inner shadow-black/50">
                {finalAnswerText}
              </div>
            </div>

            {confidenceResult && (
              <div className="grid md:grid-cols-[200px_1fr] gap-6">
                <div>
                  <p className="text-sm font-medium text-zinc-400 mb-2 uppercase tracking-wider">Confidence Score</p>
                  <div className="flex items-end gap-2">
                    <span className={`text-4xl font-bold ${confidenceResult.score >= 80 ? 'text-green-400' : confidenceResult.score >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {confidenceResult.score}%
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-2">Based on multiple reasoning signals</p>
                </div>
                
                <div className="space-y-3">
                  <p className="text-sm font-medium text-zinc-400 mb-2 uppercase tracking-wider">Evidence</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {confidenceResult.evidence.map((ev, i) => (
                      <div key={i} className={`flex items-center gap-3 p-3 rounded border ${ev.passed ? 'bg-green-950/20 border-green-900/30 text-green-400' : 'bg-red-950/20 border-red-900/30 text-red-400'}`}>
                        {ev.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                        <span className="text-xs font-medium">{ev.label}</span>
                      </div>
                    ))}
                    
                    {/* Placeholder for future execution evidence */}
                    <div className="flex items-center gap-3 p-3 rounded border bg-zinc-900/30 border-zinc-800 text-zinc-500 opacity-50">
                      <ChevronRight className="h-4 w-4" />
                      <span className="text-xs font-medium">Code execution pending</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
