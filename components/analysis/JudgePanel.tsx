"use client"
import { Scale, CheckCircle2, XCircle, AlertTriangle } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { useAppStore } from "@/lib/store"

export function JudgePanel() {
  const solverState = useAppStore(state => state.solverState);
  
  if (solverState.status === 'idle') return null;

  const consensus = solverState.consensus;
  const judgeVerdict = solverState.judgeVerdict;
  const isSolving = solverState.status === 'solving';

  if (!isSolving && consensus && !consensus.hasDisagreement) {
    return (
      <Card className="border-zinc-800 bg-zinc-950/50">
        <CardContent className="pt-6 flex flex-col items-center justify-center text-zinc-500 h-32">
          <Scale className="h-8 w-8 mb-2 opacity-50" />
          <p className="text-sm">AI Judge skipped.</p>
          <p className="text-xs">No meaningful disagreement detected among models.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-zinc-800 bg-zinc-950/50">
      <CardHeader className="pb-3 border-b border-zinc-800/50">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Scale className="h-4 w-4 text-red-400" /> Independent AI Judge
            </CardTitle>
          </div>
          {isSolving && <span className="text-xs text-zinc-500 animate-pulse">Waiting for consensus...</span>}
        </div>
      </CardHeader>
      
      <CardContent className="pt-4">
        {isSolving || !judgeVerdict ? (
          <div className="h-32 flex items-center justify-center text-sm text-zinc-500">
            Awaiting evaluation...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <p className="text-xs text-zinc-500 uppercase mb-1 tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-green-400" /> Selected Answer
                </p>
                <p className="text-sm text-white font-medium bg-zinc-900/80 border border-green-900/50 rounded px-3 py-2">
                  {judgeVerdict.selectedAnswer}
                </p>
              </div>
              <div className="w-32">
                <p className="text-xs text-zinc-500 uppercase mb-1 tracking-wider">Confidence</p>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${judgeVerdict.confidence > 75 ? 'text-green-400' : 'text-yellow-400'}`}>
                    {judgeVerdict.confidence}%
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded p-3">
              <p className="text-xs text-zinc-500 uppercase mb-2 tracking-wider">Reasoning</p>
              <p className="text-sm text-zinc-300 leading-relaxed">{judgeVerdict.reason}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded p-3">
                <p className="text-xs text-zinc-500 uppercase mb-3 tracking-wider flex items-center gap-1">
                  <XCircle className="h-3 w-3 text-red-400" /> Rejected Candidates
                </p>
                <ul className="text-xs text-zinc-400 list-disc list-inside space-y-1">
                  {judgeVerdict.rejectedCandidates.length > 0 ? (
                    judgeVerdict.rejectedCandidates.map((r, i) => <li key={i}>{r}</li>)
                  ) : (
                    <li>None explicitly rejected</li>
                  )}
                </ul>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded p-3">
                <p className="text-xs text-zinc-500 uppercase mb-3 tracking-wider flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3 text-yellow-400" /> Uncertainties & Edge Cases
                </p>
                <ul className="text-xs text-zinc-400 list-disc list-inside space-y-1">
                  {judgeVerdict.uncertainties.length > 0 ? (
                    judgeVerdict.uncertainties.map((u, i) => <li key={i}>{u}</li>)
                  ) : (
                    <li>No major uncertainties identified</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
