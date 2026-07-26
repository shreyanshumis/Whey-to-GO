export type WorkoutTimerSnapshot = {
  pausedAtMs: number | null;
  startedAtMs: number;
  status: "paused" | "ready" | "running";
  totalPausedMs: number;
};

export function getElapsedWorkoutSeconds(snapshot: WorkoutTimerSnapshot, nowMs: number): number {
  if (snapshot.status === "ready" || snapshot.startedAtMs === 0) {
    return 0;
  }

  const pausedTime = snapshot.status === "paused" && snapshot.pausedAtMs ? nowMs - snapshot.pausedAtMs : 0;
  return Math.max(0, Math.floor((nowMs - snapshot.startedAtMs - snapshot.totalPausedMs - pausedTime) / 1000));
}

export function getRestSeconds(restUntilMs: number | null, nowMs: number): number {
  return restUntilMs ? Math.max(0, Math.ceil((restUntilMs - nowMs) / 1000)) : 0;
}
