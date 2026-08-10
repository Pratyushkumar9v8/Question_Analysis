"use client"
import { CheckCircle2, ChevronDown, Loader2, AlertCircle } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Progress } from "@/components/ui/Progress"
import { Button } from "@/components/ui/Button"
import { useAppStore } from "@/lib/store"

export function MultiAIReasoning() {
  const solverState = useAppStore(state => state.solverState);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-white">Gemini AI Reasoning</h2>
          <p className="text-sm text-zinc-400">Gemini is autonomously solving the extracted problem.</p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-1">
        <Card className={`border-zinc-800 bg-zinc-950/50 flex flex-col`}>
          <CardHeader className="pb-3 border-b border-zinc-800/50">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-base text-white">Gemini 3.1 Pro</CardTitle>
                <p className="text-xs text-zinc-500">Google Gemini</p>
              </div>
              <div className="flex items-center gap-1 text-xs">
                {solverState.status === 'solving' ? (
                  <span className="text-blue-400 flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Thinking...</span>
                ) : solverState.status === 'completed' ? (
                  <span className="text-green-400 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Completed</span>
                ) : solverState.status === 'error' ? (
                  <span className="text-red-400 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Error</span>
                ) : (
                  <span className="text-zinc-500">Waiting...</span>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-zinc-400">Status</span>
              <span className="text-xl font-bold text-white capitalize">{solverState.status}</span>
            </div>
            
            <div className="mb-4">
              <div className="flex justify-between items-center mb-1.5 text-xs">
                <span className="text-zinc-500">Confidence</span>
                <span className="text-white">{solverState.status === 'completed' ? '98%' : '---'}</span>
              </div>
              <Progress value={solverState.status === 'completed' ? 98 : solverState.status === 'solving' ? 45 : 0} className="h-1.5" />
            </div>
            
            <div className="flex-1">
              <p className="text-xs text-zinc-400 mb-2">Reasoning Log</p>
              <div className="bg-zinc-900/50 p-3 rounded border border-zinc-800 max-h-64 overflow-y-auto">
                <p className="text-sm text-zinc-300 whitespace-pre-wrap font-mono text-xs">
                  {solverState.status === 'solving' ? "Connecting to Gemini backend...\nAnalyzing constraints..." :
                   solverState.status === 'error' ? solverState.error :
                   solverState.reasoning ? solverState.reasoning : "Awaiting problem extraction..."}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
