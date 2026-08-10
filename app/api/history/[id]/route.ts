import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await params

  try {
    const analysis = await prisma.analysis.findUnique({
      where: {
        id,
        userId: session.user.id
      }
    })
    
    if (!analysis) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    return NextResponse.json(analysis)
  } catch (error) {
    console.error("Failed to fetch analysis:", error)
    return NextResponse.json({ error: "Failed to fetch analysis" }, { status: 500 })
  }
}
