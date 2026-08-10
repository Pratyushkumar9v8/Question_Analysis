"use client"
import { CheckCircle2, Circle, Loader2 } from "lucide-react"
import { useAppStore } from "@/lib/store"

export function AnalysisPipeline() {
  const extractedData = useAppStore(state => state.extractedData)
  const solverState = useAppStore(state => state.solverState)

  // Derive stage statuses from real app state
  const stages = [
    {
      id: "upload",
      label: "UPLOAD",
      status: extractedData ? "completed" : "completed",
    },
    {
      id: "extract",
      label: "EXTRACT",
      status: extractedData ? "completed" : "processing",
    },
    {
      id: "classify",
      label: "CLASSIFY",
      status: extractedData ? "completed" : "pending",
    },
    {
      id: "solve",
      label: "SOLVE",
      status:
        solverState.status === "completed"
          ? "completed"
          : solverState.status === "solving"
          ? "processing"
          : extractedData
          ? "processing"
          : "pending",
    },
    {
      id: "verify",
      label: "VERIFY",
      status:
        solverState.status === "completed" ? "completed" : "pending",
    },
    {
      id: "result",
      label: "RESULT",
      status: solverState.status === "completed" ? "completed" : "pending",
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      {stages.map((stage, index) => (
        <div key={stage.id} className="flex items-start gap-4">
          <div className="flex flex-col items-center gap-2">
            {stage.status === "completed" && <CheckCircle2 className="h-5 w-5 text-green-500" />}
            {stage.status === "processing" && <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />}
            {stage.status === "pending" && <Circle className="h-5 w-5 text-zinc-600" />}
            {index < stages.length - 1 && (
              <div className={`h-8 w-px ${stage.status === "completed" ? "bg-green-500/30" : "bg-zinc-800"}`} />
            )}
          </div>
          <div
            className={`text-sm font-semibold tracking-wider ${
              stage.status === "completed"
                ? "text-zinc-300"
                : stage.status === "processing"
                ? "text-white"
                : "text-zinc-600"
            }`}
          >
            {stage.label}
          </div>
        </div>
      ))}
    </div>
  )
}
