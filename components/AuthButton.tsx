"use client"

import { useState } from "react"
import { signIn, signOut } from "next-auth/react"
import { Button } from "./ui/Button"
import { LogOut, User } from "lucide-react"

interface AuthButtonProps {
  session: any
}

export function AuthButton({ session }: AuthButtonProps) {
  const [isSigningIn, setIsSigningIn] = useState(false)

  if (session?.user) {
    return (
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2">
          {session.user.image ? (
            <img src={session.user.image} alt="Avatar" className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
              <User className="w-4 h-4 text-zinc-400" />
            </div>
          )}
          <span className="text-sm font-medium text-zinc-300">{session.user.name}</span>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => signOut()}
          className="border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    )
  }

  return (
    <Button 
      onClick={() => {
        setIsSigningIn(true)
        signIn("google")
      }}
      disabled={isSigningIn}
      className="bg-blue-600 hover:bg-blue-700 text-white"
    >
      {isSigningIn ? "Signing In..." : "Sign In with Google"}
    </Button>
  )
}
