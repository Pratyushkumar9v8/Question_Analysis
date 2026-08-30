"use client"
import { CheckCircle2, XCircle, Circle, ChevronRight } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { useAppStore } from "@/lib/store"

export function VerificationPanel() {
  const solverState = useAppStore(state => state.solverState)
  const extractedData = useAppStore(state => state.extractedData)

  const isCompleted = solverState.status === "completed"
  const isSolving = solverState.status === "solving"
  const hasCode = isCompleted && !!solverState.code

  const isMcqOrTheory = extractedData?.classification?.includes("noExecutionNeeded");

  const checks = [
    {
      id: 1,
      label: "Problem extracted",
      status: extractedData ? "passed" : "pending",
      detail: extractedData ? extractedData.classification.join(", ") || "Classified" : "Waiting...",
    },
    {
      id: 2,
      label: "Gemini connected",
      status: isCompleted || isSolving ? "passed" : "pending",
      detail: isCompleted || isSolving ? "Backend reached" : "Waiting for analysis...",
    },
    {
      id: 3,
      label: "Solution generated",
      status: isCompleted ? "passed" : isSolving ? "processing" : "pending",
      detail: isCompleted ? "Code ready in editor" : isSolving ? "Gemini thinking..." : "Pending",
    },
    {
      id: 4,
      label: "Code extracted",
      status: hasCode ? "passed" : (isMcqOrTheory && isCompleted) ? "passed" : isCompleted ? "failed" : "pending",
      detail: hasCode ? "Code block found in response" : (isMcqOrTheory && isCompleted) ? "Not required for theory question" : isCompleted ? "No code block in response" : "Pending",
    },
  ]

  return (
    <Card className="border-zinc-800 bg-zinc-950/50">
      <CardHeader>
        <CardTitle className="text-lg">Verification</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {checks.map((check) => (
            <div key={check.id} className="flex items-center justify-between p-3 rounded-lg border border-zinc-800/50 bg-zinc-900/30">
              <div className="flex items-center gap-3">
                {check.status === "passed" && <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />}
                {check.status === "failed" && <XCircle className="h-5 w-5 text-red-500 shrink-0" />}
                {check.status === "processing" && (
                  <div className="h-5 w-5 shrink-0 rounded-full border-2 border-zinc-600 border-t-blue-500 animate-spin" />
                )}
                {check.status === "pending" && <Circle className="h-5 w-5 text-zinc-600 shrink-0" />}
                <div>
                  <div className={`text-sm font-medium ${check.status === "processing" ? "text-white" : "text-zinc-300"}`}>
                    {check.label}
                  </div>
                  <div className="text-xs text-zinc-500">{check.detail}</div>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
