export interface NoteJobPayload {
  examId: string;
  questionId: string;
  signalNumber: number;
}

export interface NoteJobRecord {
  id: string;
  examId: string;
  questionId: string;
  signalNumber: number;
  status: "pending" | "processing" | "completed" | "failed";
  error?: string;
  createdAt: string;
  completedAt?: string;
}

const memoryJobQueue: NoteJobRecord[] = [];

export function enqueueNoteJob(payload: NoteJobPayload): NoteJobRecord {
  const job: NoteJobRecord = {
    id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    examId: payload.examId,
    questionId: payload.questionId,
    signalNumber: payload.signalNumber,
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  memoryJobQueue.push(job);
  return job;
}

export function updateNoteJobStatus(
  jobId: string,
  status: "processing" | "completed" | "failed",
  error?: string
): void {
  const job = memoryJobQueue.find((j) => j.id === jobId);
  if (job) {
    job.status = status;
    if (error) job.error = error;
    if (status === "completed" || status === "failed") {
      job.completedAt = new Date().toISOString();
    }
  }
}

export function getJobsForExam(examId: string): NoteJobRecord[] {
  return memoryJobQueue.filter((j) => j.examId === examId);
}

/**
 * Executes an async worker across items with a bounded concurrency limit.
 */
export async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  if (items.length === 0) return [];
  const safeLimit = Math.max(1, Math.min(limit, items.length));
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await worker(items[current], current);
    }
  }

  await Promise.all(Array.from({ length: safeLimit }, () => runWorker()));
  return results;
}
