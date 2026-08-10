import { AlertTriangle, MessagesSquare, CheckCircle2 } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"

export function DebatePanel() {
  return (
    <Card className="border-zinc-800 bg-zinc-950/50">
      <CardHeader className="border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
          <MessagesSquare className="h-5 w-5 text-purple-400" />
          <CardTitle className="text-lg">AI Debate & Critique</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="relative pl-6 border-l-2 border-zinc-800 space-y-8">
          
          <div className="relative">
            <div className="absolute -left-[35px] top-1 h-6 w-6 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-yellow-500" />
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-white">AI Critic</span>
                <span className="text-xs text-zinc-500">Found disagreement</span>
              </div>
              <p className="text-sm text-zinc-300">Model Llama 3 (70B) assumes all array values are positive. This violates the explicit constraint: <code className="bg-black/50 px-1 py-0.5 rounded text-red-300">-10⁹ ≤ A[i] ≤ 10⁹</code>.</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-[35px] top-1 h-6 w-6 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-red-500" />
            </div>
            <div className="bg-red-950/20 border border-red-900/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span className="font-semibold text-red-200">Verdict</span>
              </div>
              <p className="text-sm text-red-200/80">Model Llama 3 (70B)'s approach (Option A) is mathematically invalid for this input space.</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-[35px] top-1 h-6 w-6 rounded-full bg-zinc-900 border-2 border-zinc-800 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6 text-green-500 bg-black rounded-full" />
            </div>
            <div className="bg-green-950/10 border border-green-900/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold text-green-400">AI Judge</span>
              </div>
              <p className="text-sm text-zinc-300">Consensus is strong around Option C. Prefix sum with hash map correctly handles negative numbers and satisfies the O(N) time complexity requirement.</p>
            </div>
          </div>
          
        </div>
      </CardContent>
    </Card>
  )
}
