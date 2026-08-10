import { CheckCircle2, Settings, Zap } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"

const models = [
  { id: "gemini-3-1-flash-lite", name: "Gemini 3.1 Flash Lite", provider: "Google", status: "Available", capabilities: ["Vision", "Reasoning", "Fast"], priority: 1, successRate: "99.1%", latency: "0.4s" },
  { id: "gemini-1-5", name: "Gemini 1.5 Pro", provider: "Google", status: "Available", capabilities: ["Vision", "Reasoning", "Long Context"], priority: 2, successRate: "96.4%", latency: "1.3s" },
]

export default function ModelsPage() {
  return (
    <div className="p-6 md:p-12 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Models</h1>
        <p className="text-sm text-zinc-400 mt-1">Configure and monitor the AI models used for consensus and debate.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
        {models.map((model) => (
          <Card key={model.id} className="border-zinc-800 bg-zinc-950/50">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl flex items-center gap-2">
                    {model.name}
                  </CardTitle>
                  <CardDescription className="mt-1">{model.provider}</CardDescription>
                </div>
                <Badge variant="success" className="flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" /> {model.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Capabilities</div>
                  <div className="flex flex-wrap gap-2">
                    {model.capabilities.map((cap) => (
                      <Badge key={cap} variant="secondary" className="bg-zinc-900 border border-zinc-800">{cap}</Badge>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-800">
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">Priority</div>
                    <div className="text-sm font-medium">{model.priority}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">Success Rate</div>
                    <div className="text-sm font-medium">{model.successRate}</div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-1">Avg Latency</div>
                    <div className="text-sm font-medium flex items-center gap-1 text-zinc-300">
                      <Zap className="h-3 w-3 text-yellow-500" /> {model.latency}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
