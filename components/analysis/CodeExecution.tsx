"use client"

import { useState } from "react"
import { Play, Check, X, Clock, Database, Maximize2, Minimize2, Copy } from "lucide-react"
import { Card, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/lib/store"

export function CodeExecution() {
  const [isMaximized, setIsMaximized] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const solverState = useAppStore(state => state.solverState)

  const codeString = solverState.code || "// Waiting for Gemini to write the solution..."

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString)
    setIsCopied(true)
    setTimeout(() => setIsCopied(false), 2000)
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
        <div className="flex flex-col overflow-hidden h-full">
          <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-zinc-400">SOLUTION</span>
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
              <Button size="sm" variant="secondary" className="h-7 text-xs bg-green-900/50 text-green-400 hover:bg-green-900/70 border border-transparent">
                <Play className="mr-1 h-3 w-3" /> Run Tests
              </Button>
            </div>
          </div>
          <div className="p-4 bg-[#0d0d0d] text-zinc-300 font-mono text-xs leading-relaxed flex-1 overflow-x-auto">
            <pre><code>{codeString}</code></pre>
          </div>
        </div>

        {/* Test Results Pane */}
        <div className="flex flex-col bg-zinc-950">
          <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-900/50">
            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Test Results</span>
            <div className="flex gap-4 text-xs font-medium text-zinc-400">
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> --s</span>
              <span className="flex items-center gap-1"><Database className="h-3 w-3" /> --MB</span>
            </div>
          </div>
          
          <div className="flex-1 p-4 overflow-y-auto space-y-2 flex flex-col items-center justify-center">
             {solverState.status === 'completed' ? (
                <div className="text-center text-zinc-500">
                  <p className="text-sm">Code generated successfully.</p>
                  <p className="text-xs mt-2">Click "Run Tests" to verify.</p>
                </div>
             ) : (
                <div className="text-center text-zinc-600">
                  <p className="text-sm">Awaiting code...</p>
                </div>
             )}
          </div>
        </div>

      </div>
    </Card>
  )
}
