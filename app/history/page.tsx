"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { Search, Filter, Code2, Clock, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"

export default function HistoryPage() {
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("/api/history")
        if (res.ok) {
          const data = await res.json()
          setHistory(data)
        }
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchHistory()
  }, [])

  return (
    <div className="p-6 md:p-12 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analysis History</h1>
          <p className="text-sm text-zinc-400 mt-1">Review past questions and consensus results.</p>
        </div>
        
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Search history..." 
              className="h-10 w-[250px] rounded-md border border-zinc-800 bg-zinc-950 pl-9 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-zinc-700"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden border-zinc-800 bg-zinc-950/50">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center p-12">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
            </div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <div className="h-12 w-12 rounded-full bg-zinc-900 flex items-center justify-center mb-4">
                <Clock className="h-6 w-6 text-zinc-500" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">No history yet</h3>
              <p className="text-sm text-zinc-400 mb-6">You haven't analyzed any problems yet.</p>
              <Link href="/" className="text-blue-400 hover:text-blue-300 text-sm font-medium">
                Analyze your first problem &rarr;
              </Link>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-zinc-500 uppercase bg-zinc-900 border-b border-zinc-800">
                <tr>
                  <th className="px-6 py-4 font-medium">Question</th>
                  <th className="px-6 py-4 font-medium">Classification</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium">Created</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50 transition-colors cursor-pointer" onClick={() => window.location.href = `/analysis/${item.id}`}>
                    <td className="px-6 py-4 font-medium text-white">
                      {item.problemStatement ? (
                        item.problemStatement.length > 80 ? item.problemStatement.slice(0, 80) + '...' : item.problemStatement
                      ) : "Untitled Problem"}
                    </td>
                    <td className="px-6 py-4">
                      {item.classification && item.classification.length > 0 ? (
                        <Badge variant="secondary">{item.classification[0]}</Badge>
                      ) : (
                        <span className="text-zinc-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4"><Badge variant="default" className="bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20">Completed</Badge></td>
                    <td className="px-6 py-4 text-zinc-500 text-xs">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  )
}
