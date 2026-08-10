"use client"

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Edit2 } from "lucide-react"
import { useAppStore } from "@/lib/store"

const MOCK_DATA = {
  problemStatement: "Find the longest subarray whose sum equals K.",
  constraints: ["1 ≤ N ≤ 10⁵", "-10⁹ ≤ A[i] ≤ 10⁹"],
  inputOutput: "In: N K, A[1]...A[N]\nOut: Maximum length",
  options: ["A. O(N²)", "B. O(N log N)", "C. O(N)", "D. O(log N)"],
  classification: ["DSA", "Array", "Prefix Sum", "Hash Map", "Medium"]
}

export function ExtractionPanel() {
  const extractedData = useAppStore(state => state.extractedData)
  const data = extractedData || MOCK_DATA

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="border-zinc-800 bg-zinc-950/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm text-zinc-400 uppercase tracking-wider">Original Image</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-video w-full rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 overflow-hidden relative">
            {/* Mock original image content */}
            <div className="absolute inset-0 p-4 font-mono text-xs text-zinc-500 overflow-hidden opacity-30 select-none whitespace-pre-wrap">
              {data.problemStatement}
            </div>
            <span className="z-10 bg-black/50 px-3 py-1 rounded-full text-xs">uploaded_image.png</span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-950/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm text-zinc-400 uppercase tracking-wider">Extracted Question</CardTitle>
          <Button variant="ghost" size="icon" className="h-6 w-6"><Edit2 className="h-3 w-3" /></Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="text-xs text-zinc-500 mb-1">Problem Statement</h4>
            <p className="text-sm text-white whitespace-pre-wrap">{data.problemStatement}</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs text-zinc-500 mb-1">Constraints</h4>
              {data.constraints.length > 0 ? (
                <ul className="text-sm text-white font-mono bg-zinc-900 p-2 rounded border border-zinc-800">
                  {data.constraints.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              ) : (
                <div className="text-sm text-zinc-600 font-mono italic">None detected</div>
              )}
            </div>
            <div>
              <h4 className="text-xs text-zinc-500 mb-1">Input / Output</h4>
              <div className="text-sm text-white font-mono bg-zinc-900 p-2 rounded border border-zinc-800 whitespace-pre-wrap">
                {data.inputOutput || "N/A"}
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="text-xs text-zinc-500 mb-1">Options</h4>
            {data.options && data.options.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                {data.options.map((opt, i) => (
                  <div key={i} className="bg-zinc-900 p-2 rounded border border-zinc-800">{opt}</div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-zinc-600 font-mono italic">Not a multiple-choice question</div>
            )}
          </div>
          
          <div className="pt-2 border-t border-zinc-800">
            <h4 className="text-xs text-zinc-500 mb-2">Classification</h4>
            <div className="flex flex-wrap gap-2">
              {data.classification.map((tag, i) => (
                <Badge key={i} variant={i === data.classification.length - 1 ? "secondary" : "outline"}>
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
