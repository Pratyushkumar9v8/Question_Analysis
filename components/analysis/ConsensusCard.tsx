import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"

const consensusData = {
  answer: "C",
  modelsAgree: 4,
  totalModels: 5,
  confidence: 92,
  distribution: [
    { option: "A", count: 1, percentage: 20 },
    { option: "B", count: 0, percentage: 0 },
    { option: "C", count: 4, percentage: 80 },
    { option: "D", count: 0, percentage: 0 },
  ]
}

export function ConsensusCard() {
  return (
    <Card className="border-zinc-800 bg-zinc-950/80 shadow-[0_0_40px_rgba(255,255,255,0.03)] overflow-hidden relative">
      {/* Decorative gradient */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-50" />
      
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-sm text-zinc-400 uppercase tracking-widest">AI Consensus</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <div className="text-6xl font-bold text-white mb-2">{consensusData.answer}</div>
        <div className="text-sm text-zinc-400 mb-6">{consensusData.modelsAgree} / {consensusData.totalModels} models agree</div>
        
        <div className="w-full space-y-3 mb-6">
          {consensusData.distribution.map((item) => (
            <div key={item.option} className="flex items-center gap-3">
              <div className="w-6 text-center font-bold text-zinc-300">{item.option}</div>
              <div className="flex-1 h-2 bg-zinc-900 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${item.option === consensusData.answer ? 'bg-white' : 'bg-zinc-600'}`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <div className="w-4 text-right text-sm text-zinc-500">{item.count}</div>
            </div>
          ))}
        </div>
        
        <div className="w-full pt-4 border-t border-zinc-800 text-center">
          <div className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Consensus Confidence</div>
          <div className="text-2xl font-semibold text-white">{consensusData.confidence}%</div>
        </div>
      </CardContent>
    </Card>
  )
}
