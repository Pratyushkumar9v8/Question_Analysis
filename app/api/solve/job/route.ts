import { NextRequest, NextResponse, after } from "next/server";
import { AIOrchestrator } from "@/lib/ai/orchestrator";
import { ConsensusEngine } from "@/lib/ai/consensus";
import { AIJudge } from "@/lib/ai/judge";
import { ConfidenceEngine } from "@/lib/ai/confidence";
import { jobQueue } from "@/lib/queue/jobQueue";
import { randomUUID } from "crypto";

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

    const jobId = randomUUID();
    jobQueue.createJob(jobId);

    // Run processing in background safely without aborting fetch contexts
    after(async () => {
      try {
        jobQueue.updateJob(jobId, { status: 'processing', progress: 10 });
        const classification = extractedData?.classification || [];

        const responses = await orchestrator.runParallel(prompt, classification);
        jobQueue.updateJob(jobId, { progress: 50 });
        
        const isMcqOrTheory = classification.includes("noExecutionNeeded");
        const successfulResponse = responses.find(r => !r.error && (isMcqOrTheory || r.candidateCode));

        const consensus = await consensusEngine.evaluate(prompt, responses.filter(r => !r.error));
        jobQueue.updateJob(jobId, { progress: 70 });

        let judgeVerdict = null;
        if (consensus.hasDisagreement && extractedData) {
           judgeVerdict = await aiJudge.evaluate(prompt, extractedData, responses.filter(r => !r.error), consensus);
        }
        jobQueue.updateJob(jobId, { progress: 85 });
        
        const confidenceResult = confidenceEngine.evaluate(consensus, judgeVerdict, 95);

        jobQueue.updateJob(jobId, { 
          status: 'completed', 
          progress: 100,
          result: {
            responses,
            consensus,
            judgeVerdict: judgeVerdict || undefined, // Fix TS error by converting null to undefined
            confidenceResult,
            code: successfulResponse ? successfulResponse.candidateCode : "",
            reasoning: successfulResponse ? successfulResponse.reasoningSummary : ""
          }
        });

      } catch (error: any) {
        console.error("Background Job error:", error);
        jobQueue.updateJob(jobId, { status: 'error', error: error.message });
      }
    });

    return NextResponse.json({ jobId }, { status: 202 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
