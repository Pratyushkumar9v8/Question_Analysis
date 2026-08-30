"use client"

import { useState } from "react"
import { Play, Check, X, Clock, Database, Maximize2, Minimize2, Copy, Loader2, AlertCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/lib/store"

export function CodeExecution() {
  const [isMaximized, setIsMaximized] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [isExecuting, setIsExecuting] = useState(false)
  const [execError, setExecError] = useState("")

  const solverState = useAppStore(state => state.solverState)
  const setSolverState = useAppStore(state => state.setSolverState)
  const extractedData = useAppStore(state => state.extractedData)

  const codeString = solverState.code || "// Waiting for reasoning models to output candidate solution..."
  const results = solverState.executionResults || []
  const candidateExecutions = solverState.candidateExecutions || []
  
  const totalPassed = results.filter(r => r.passed).length
  const totalTests = results.length

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
  }

  const runTests = async () => {
    if (!solverState.code || !extractedData) return;
    setIsExecuting(true);
    setExecError("");
    
    try {
      const res = await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          code: solverState.code, 
          extractedData,
          models: solverState.responses 
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        setSolverState({ 
          executionResults: data.executionResults,
          candidateExecutions: data.candidateExecutions 
        });
      } else {
        setExecError(data.error || "Failed to execute");
      }
    } catch (e: any) {
      setExecError(e.message);
    } finally {
      setIsExecuting(false);
    }
  }

  return (
    <Card className={cn(
      "border-zinc-800 bg-zinc-950/50 overflow-hidden transition-all duration-300",
      isMaximized ? "fixed inset-4 z-50 shadow-2xl shadow-black" : ""
    )}>
      <div className={cn(
        "grid divide-y lg:divide-y-0 lg:divide-x divide-zinc-800",
        isMaximized ? "grid-cols-[70%_30%] h-full" : "lg:grid-cols-[60%_40%]"
      )}>
        
        {/* Editor Pane */}
        <div className="flex flex-col overflow-hidden h-full max-h-[600px]">
          <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-400">SOLUTION CODE</span>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                size="icon" 
                variant="ghost" 
                className={cn("h-7 w-7 transition-colors", isCopied ? "text-green-500" : "text-zinc-400 hover:text-white hover:bg-zinc-800")} 
                onClick={handleCopy}
              >
                {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button size="icon" variant="ghost" className="h-7 w-7 text-zinc-400 hover:text-white hover:bg-zinc-800" onClick={() => setIsMaximized(!isMaximized)}>
                {isMaximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </Button>
              <Button 
                size="sm" 
                variant="secondary" 
                className="h-7 text-xs bg-blue-900/50 text-blue-400 hover:bg-blue-900/70 border border-transparent disabled:opacity-50"
                onClick={runTests}
                disabled={isExecuting || !solverState.code || solverState.status === 'solving'}
              >
                {isExecuting ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Play className="mr-1 h-3 w-3" />}
                {isExecuting ? "Testing Candidates..." : "Differential Test"}
              </Button>
            </div>
          </div>
          <div className="p-4 bg-[#0d0d0d] text-zinc-300 font-mono text-xs leading-relaxed flex-1 overflow-auto">
            <pre><code>{codeString}</code></pre>
          </div>
        </div>

        {/* Test Results Pane */}
        <div className="flex flex-col bg-zinc-950 max-h-[600px]">
          <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-900/50">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Test Results</span>
            <div className="flex gap-4 text-xs font-medium text-zinc-400">
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {results.length > 0 ? "Done" : "--"}</span>
            </div>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
             {execError ? (
               <div className="text-red-400 text-xs flex flex-col items-center justify-center h-full gap-2">
                 <AlertCircle className="h-6 w-6" />
                 <p>{execError}</p>
               </div>
             ) : results.length > 0 ? (
               <div className="space-y-4">
                 
                 {/* Differential Testing Summary */}
                 {candidateExecutions.length > 1 && (
                   <div className="bg-zinc-900/30 border border-zinc-800 p-3 rounded-lg mb-4">
                     <p className="text-xs text-zinc-400 uppercase tracking-wider mb-2">Differential Candidates</p>
                     <div className="space-y-2">
                       {candidateExecutions.map((ce, idx) => (
                         <div key={idx} className="flex items-center justify-between text-xs">
                           <span className="text-zinc-300">{ce.provider} Code</span>
                           <span className={cn("font-medium", ce.overallStatus === "Passed" ? "text-green-400" : "text-red-400")}>{ce.overallStatus}</span>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}

                 <div className="flex items-center justify-between mb-4 bg-zinc-900/50 p-3 rounded border border-zinc-800">
                   <span className="text-sm text-zinc-400">Primary Code Passed</span>
                   <span className={cn("font-bold text-lg", totalPassed === totalTests ? "text-green-400" : "text-yellow-400")}>
                     {totalPassed} / {totalTests}
                   </span>
                 </div>
                 {results.map((r, i) => (
                   <div key={i} className={cn("p-3 rounded border text-xs", r.passed ? "bg-green-950/20 border-green-900/30" : "bg-red-950/20 border-red-900/30")}>
                     <div className="flex justify-between items-center mb-2">
                       <span className={cn("font-semibold uppercase tracking-wider", r.passed ? "text-green-400" : "text-red-400")}>Test {i+1} - {r.test.type}</span>
                       <span className="text-zinc-500">{r.status}</span>
                     </div>
                     <div className="space-y-1 font-mono mt-2">
                       <p className="text-zinc-400">Input: <span className="text-zinc-300 line-clamp-1">{r.test.input}</span></p>
                       <p className="text-zinc-400">Oracle Expected: <span className="text-zinc-300 line-clamp-1">{r.test.expectedOutput}</span></p>
                       <p className="text-zinc-400">Actual: <span className="text-zinc-300 line-clamp-2">{r.actualOutput || r.error || "No output"}</span></p>
                     </div>
                   </div>
                 ))}
               </div>
             ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-zinc-600 gap-2">
                  <p className="text-sm">{solverState.status === 'solving' ? 'Awaiting code...' : 'Click "Differential Test" to verify candidates against an Oracle reference code.'}</p>
                </div>
             )}
          </div>
        </div>

      </div>
    </Card>
  )
}
