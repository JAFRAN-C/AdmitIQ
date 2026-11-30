export interface NoteJobPayload {
  userId: string;
  chapterId: number;
  examId: string;
  attemptSignals: Array<{
    questionId: string;
    signalNumber: number;
    isCorrect: boolean;
  }>;
}

export interface NoteJobRecord {
  id: string;
  userId: string;
  chapterId: number;
  examId: string;
  status: "pending" | "processing" | "completed" | "failed";
  payload: NoteJobPayload;
  createdAt: string;
  completedAt?: string;
}

// In-memory job queue worker for sub-second background processing
const memoryJobQueue: NoteJobRecord[] = [];

export function enqueueNoteJob(payload: NoteJobPayload): NoteJobRecord {
  const job: NoteJobRecord = {
    id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: payload.userId,
    chapterId: payload.chapterId,
    examId: payload.examId,
    status: "pending",
    payload,
    createdAt: new Date().toISOString(),
  };

  memoryJobQueue.push(job);
  return job;
}

export function getPendingNoteJobs(): NoteJobRecord[] {
  return memoryJobQueue.filter((j) => j.status === "pending");
}

export function markNoteJobCompleted(jobId: string): void {
  const job = memoryJobQueue.find((j) => j.id === jobId);
  if (job) {
    job.status = "completed";
    job.completedAt = new Date().toISOString();
  }
}
