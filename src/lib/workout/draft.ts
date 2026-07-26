export type StoredWorkoutDraft = {
  currentIndex: number;
  exercises: unknown[];
  pausedAtMs: number | null;
  restUntilMs: number | null;
  sessionId: string;
  startedAtMs: number;
  status: "paused" | "ready" | "running";
  totalPausedMs: number;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isStoredWorkoutDraft(value: unknown, sessionId: string): value is StoredWorkoutDraft {
  if (!isObject(value)) {
    return false;
  }

  return (
    value.sessionId === sessionId &&
    typeof value.startedAtMs === "number" &&
    typeof value.totalPausedMs === "number" &&
    typeof value.currentIndex === "number" &&
    (value.pausedAtMs === null || typeof value.pausedAtMs === "number") &&
    (value.restUntilMs === null || typeof value.restUntilMs === "number") &&
    (value.status === "running" || value.status === "paused" || value.status === "ready") &&
    Array.isArray(value.exercises)
  );
}
