import Link from "next/link"
import { Search, Bell, Settings } from "lucide-react"
import { auth } from "@/auth"
import { AuthButton } from "@/components/AuthButton"

export async function Header() {
  const session = await auth()
  
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-black/40 backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-black">
              <span className="font-bold text-xs">QA</span>
            </div>
            <span className="font-semibold text-sm tracking-tight text-white">AI Question Analysis</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
            <Link href="/" className="hover:text-white transition-colors">Analyze</Link>
            <Link href="/history" className="hover:text-white transition-colors">History</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-zinc-400">
          <button className="hover:text-white transition-colors">
            <Search className="h-4 w-4" />
          </button>
          <button className="hover:text-white transition-colors">
            <Bell className="h-4 w-4" />
          </button>
          <Link href="/settings" className="hover:text-white transition-colors">
            <Settings className="h-4 w-4" />
          </Link>
          <div className="h-4 w-px bg-zinc-800" />
          <AuthButton session={session} />
        </div>
      </div>
    </header>
  )
}
