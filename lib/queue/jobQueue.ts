import { ExtractedData, SolverState } from "@/lib/store";

export interface JobState {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'error';
  progress: number;
  result?: Partial<SolverState>;
  error?: string;
}

class JobQueue {
  private jobs: Map<string, JobState> = new Map();

  createJob(id: string): JobState {
    const job: JobState = { id, status: 'queued', progress: 0 };
    this.jobs.set(id, job);
    return job;
  }

  getJob(id: string): JobState | undefined {
    return this.jobs.get(id);
  }

  updateJob(id: string, update: Partial<JobState>) {
    const job = this.jobs.get(id);
    if (job) {
      this.jobs.set(id, { ...job, ...update });
    }
  }
}

// Global instance for Next.js (dev mode workaround)
const globalForQueue = globalThis as unknown as { jobQueue: JobQueue };
export const jobQueue = globalForQueue.jobQueue || new JobQueue();
if (process.env.NODE_ENV !== "production") globalForQueue.jobQueue = jobQueue;
