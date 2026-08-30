"use client"
import { CheckCircle2, AlertCircle, Users, GitMerge, FileWarning } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { useAppStore } from "@/lib/store"

export function ConsensusPanel() {
  const solverState = useAppStore(state => state.solverState);
  
  if (solverState.status === 'idle') return null;

  const consensus = solverState.consensus;
  const isSolving = solverState.status === 'solving';

  return (
    <Card className="border-zinc-800 bg-zinc-950/50">
      <CardHeader className="pb-3 border-b border-zinc-800/50">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-purple-400" /> Consensus Evaluation
            </CardTitle>
          </div>
          {isSolving && <span className="text-xs text-zinc-500 animate-pulse">Waiting for models...</span>}
        </div>
      </CardHeader>
      
      <CardContent className="pt-4">
        {isSolving || !consensus ? (
          <div className="h-32 flex items-center justify-center text-sm text-zinc-500">
            Awaiting multi-model responses to determine consensus...
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <p className="text-xs text-zinc-500 uppercase mb-1 tracking-wider">Majority Answer</p>
                <p className="text-sm text-white font-medium bg-zinc-900/80 border border-zinc-800 rounded px-3 py-2">
                  {consensus.majorityAnswer}
                </p>
              </div>
              <div className="w-32">
                <p className="text-xs text-zinc-500 uppercase mb-1 tracking-wider">Agreement</p>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${consensus.agreementRatio > 0.5 ? 'text-green-400' : 'text-yellow-400'}`}>
                    {Math.round(consensus.agreementRatio * 100)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-900/50 border border-zinc-800 rounded p-3">
                <p className="text-xs text-zinc-500 uppercase mb-3 tracking-wider flex items-center gap-1">
                  <GitMerge className="h-3 w-3" /> Candidate Groups
                </p>
                <div className="space-y-3">
                  {consensus.candidateGroups.map((cg, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-zinc-300 font-medium truncate w-3/4" title={cg.answer}>{cg.answer}</span>
                        <span className="text-zinc-500">{cg.count} model{cg.count > 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex gap-1">
                        {cg.models.map(m => (
                          <span key={m} className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">{m}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                  {consensus.candidateGroups.length === 0 && (
                    <span className="text-xs text-zinc-500">No specific groups identified.</span>
                  )}
                </div>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded p-3">
                <p className="text-xs text-zinc-500 uppercase mb-3 tracking-wider flex items-center gap-1">
                  <FileWarning className="h-3 w-3" /> Disagreements
                </p>
                {consensus.hasDisagreement ? (
                  <div className="space-y-2">
                    <p className="text-xs text-yellow-400 font-medium">{consensus.disagreementReason}</p>
                    <ul className="text-xs text-zinc-400 list-disc list-inside space-y-1">
                      {consensus.reasoningConflicts.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-green-400">
                    <CheckCircle2 className="h-4 w-4" /> No meaningful contradictions found.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
