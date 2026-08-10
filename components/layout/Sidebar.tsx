"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { PlusCircle, Clock, History, PanelLeftClose, PanelLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/Button"

export function Sidebar() {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [recentAnalyses, setRecentAnalyses] = useState<any[]>([])

  useEffect(() => {
    fetch("/api/history")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setRecentAnalyses(data.slice(0, 5))
        }
      })
      .catch(console.error)
  }, [])

  const navItems = [
    { name: "New Analysis", href: "/", icon: PlusCircle },
    { name: "History", href: "/history", icon: History },
  ]

  return (
    <div className={cn(
      "hidden md:flex flex-col border-r border-white/5 bg-black/20 h-[calc(100vh-3.5rem)] transition-all duration-300 relative",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <Button 
        variant="ghost" 
        size="icon" 
        className="absolute -right-3 top-4 h-6 w-6 rounded-full border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white z-10 hidden md:flex items-center justify-center"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? <PanelLeft className="h-3 w-3" /> : <PanelLeftClose className="h-3 w-3" />}
      </Button>
      
      <div className="flex-1 overflow-x-hidden overflow-y-auto py-6">
        <nav className="grid items-start px-2 text-sm font-medium gap-1">
          {navItems.map((item, index) => {
            const Icon = item.icon
            const isActive = pathname === item.href || (pathname.startsWith('/analysis') && item.href === '/')
            return (
              <Link
                key={index}
                href={item.href}
                className={cn(
                  "flex items-center rounded-lg py-2 transition-all hover:bg-zinc-900 group",
                  isCollapsed ? "justify-center px-0" : "gap-3 px-3",
                  isActive ? "bg-zinc-900 text-white" : "text-zinc-400"
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className={cn("shrink-0", isCollapsed ? "h-5 w-5" : "h-4 w-4")} />
                {!isCollapsed && <span>{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="mt-8 px-2">
          {!isCollapsed ? (
            <h3 className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 whitespace-nowrap overflow-hidden">
              Recent Analyses
            </h3>
          ) : (
            <div className="mb-2 h-4 w-full" /> 
          )}
          
          <nav className="grid gap-1">
            {recentAnalyses.map((analysis) => (
              <Link
                key={analysis.id}
                href={`/analysis/${analysis.id}`}
                className={cn(
                  "flex items-center rounded-lg py-2 text-sm text-zinc-400 transition-all hover:bg-zinc-900 hover:text-white group",
                  isCollapsed ? "justify-center px-0" : "gap-3 px-3"
                )}
                title={isCollapsed ? analysis.problemStatement : undefined}
              >
                <Clock className={cn("shrink-0", isCollapsed ? "h-5 w-5" : "h-4 w-4")} />
                {!isCollapsed && <span className="truncate">{analysis.problemStatement || "Analysis " + analysis.id.slice(0, 8)}</span>}
              </Link>
            ))}
            {recentAnalyses.length === 0 && !isCollapsed && (
              <div className="px-3 py-2 text-xs text-zinc-600">No recent analyses</div>
            )}
          </nav>
        </div>
      </div>
    </div>
  )
}
