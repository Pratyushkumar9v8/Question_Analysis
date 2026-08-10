"use client"
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { useAppStore } from "@/lib/store"

export function FinalAnswer() {
  const solverState = useAppStore(state => state.solverState)

  if (solverState.status === "idle") {
    return (
      <Card className="border-zinc-800 bg-zinc-950/50">
        <CardContent className="pt-6 text-center text-zinc-500 py-12">
          <Circle className="h-8 w-8 mx-auto mb-3 text-zinc-700" />
          <p className="text-sm">Waiting for analysis to start...</p>
        </CardContent>
      </Card>
    )
  }

  if (solverState.status === "solving") {
    return (
      <Card className="border-blue-900/50 bg-blue-950/10">
        <CardContent className="pt-6 text-center py-12">
          <Loader2 className="h-8 w-8 mx-auto mb-3 text-blue-400 animate-spin" />
          <p className="text-white font-medium">Gemini is reasoning through the problem...</p>
          <p className="text-sm text-zinc-500 mt-2">This may take a few seconds.</p>
        </CardContent>
      </Card>
    )
  }

  if (solverState.status === "error") {
    return (
      <Card className="border-red-900/50 bg-red-950/10">
        <CardContent className="pt-6 text-center py-12">
          <AlertCircle className="h-8 w-8 mx-auto mb-3 text-red-400" />
          <p className="text-white font-medium">Analysis Failed</p>
          <p className="text-sm text-red-400 mt-2">{solverState.error || "An unknown error occurred."}</p>
        </CardContent>
      </Card>
    )
  }

  // Completed — show the reasoning/solution from Gemini
  const reasoning = solverState.reasoning || ""
  // Try to extract a brief summary (first non-code paragraph)
  const summaryLines = reasoning
    .split("\n")
    .filter(l => l.trim() && !l.startsWith("```") && !l.startsWith("#"))
    .slice(0, 5)
    .join(" ")

  return (
    <div className="space-y-6">
      <Card className="border-green-900/50 bg-green-950/10 shadow-[0_0_50px_rgba(34,197,94,0.05)]">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center pb-6 border-b border-zinc-800">
            <Badge variant="success" className="mb-4">SOLUTION READY</Badge>
            <div className="text-green-400 font-medium flex items-center gap-2 text-lg">
              <CheckCircle2 className="h-5 w-5" /> Gemini Solved It
            </div>
            <p className="text-xs text-zinc-500 mt-2">See the code in the editor above</p>
          </div>
          <div className="pt-4 text-sm text-zinc-300 max-h-48 overflow-y-auto">
            <p className="leading-relaxed">{summaryLines || "Solution generated successfully. Refer to the code editor for the full implementation."}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-950/50">
        <CardHeader>
          <CardTitle className="text-lg">Gemini Reasoning</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-zinc-900/50 rounded border border-zinc-800 p-4 max-h-96 overflow-y-auto">
            <pre className="text-xs text-zinc-300 font-mono whitespace-pre-wrap">{reasoning || "No reasoning captured."}</pre>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Tiny fallback icon used in the idle state
function Circle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}
