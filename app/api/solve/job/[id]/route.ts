import { NextRequest, NextResponse } from "next/server";
import { jobQueue } from "@/lib/queue/jobQueue";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const unwrappedParams = await params;
  const job = jobQueue.getJob(unwrappedParams.id);
  
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  return NextResponse.json(job, { status: 200 });
}
