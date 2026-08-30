import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

export async function GET() {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const history = await prisma.analysis.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    return NextResponse.json(history)
  } catch (error) {
    console.error("Failed to fetch history:", error)
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const session = await auth()
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { problemStatement, constraints, inputOutput, options, classification, code, reasoning, modelResponses, consensusResult, judgeVerdict, confidenceResult } = body

    const analysis = await prisma.analysis.create({
      data: {
        userId: session.user.id,
        problemStatement: problemStatement || "",
        constraints: constraints || [],
        inputOutput: inputOutput || "",
        options: options || [],
        classification: classification || [],
        code: code || "",
        reasoning: reasoning || "",
        modelResponses: modelResponses || [],
        consensusResult: consensusResult || null,
        judgeVerdict: judgeVerdict || null,
        confidenceResult: confidenceResult || null
      }
    })
    
    return NextResponse.json(analysis)
  } catch (error) {
    console.error("Failed to save analysis:", error)
    return NextResponse.json({ error: "Failed to save analysis" }, { status: 500 })
  }
}
