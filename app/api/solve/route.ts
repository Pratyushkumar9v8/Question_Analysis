import { NextRequest, NextResponse } from "next/server";
import { AIOrchestrator } from "@/lib/ai/orchestrator";
import { ConsensusEngine } from "@/lib/ai/consensus";
import { AIJudge } from "@/lib/ai/judge";
import { ConfidenceEngine } from "@/lib/ai/confidence";

const orchestrator = new AIOrchestrator();
const consensusEngine = new ConsensusEngine();
const aiJudge = new AIJudge();
const confidenceEngine = new ConfidenceEngine();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, extractedData } = body;

    if (!prompt) {
      return NextResponse.json({ error: "No prompt provided" }, { status: 400 });
    }
    
    const classification = extractedData?.classification || [];

    const responses = await orchestrator.runParallel(prompt, classification);
    
    // Choose the first successful response as the legacy reasoning/code
    const successfulResponse = responses.find(r => !r.error && r.candidateCode);

    // Run consensus engine
    const consensus = await consensusEngine.evaluate(prompt, responses.filter(r => !r.error));

    // Run Judge if disagreement exists
    let judgeVerdict = null;
    if (consensus.hasDisagreement && extractedData) {
       judgeVerdict = await aiJudge.evaluate(prompt, extractedData, responses.filter(r => !r.error), consensus);
    }
    
    // Run Confidence Engine
    const confidenceResult = confidenceEngine.evaluate(consensus, judgeVerdict, 95);

    return NextResponse.json({
      responses,
      consensus,
      judgeVerdict,
      confidenceResult,
      messages: [{ role: "assistant", content: successfulResponse ? successfulResponse.answer : "All models failed" }],
      legacyCode: successfulResponse ? successfulResponse.candidateCode : "",
      legacyReasoning: successfulResponse ? successfulResponse.reasoningSummary : ""
    }, { status: 200 });

  } catch (error: any) {
    console.error("Solve API error:", error);
    return NextResponse.json({ error: error.message || "Failed to solve" }, { status: 500 });
  }
}
