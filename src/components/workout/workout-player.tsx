"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { completeWorkoutAction, saveWorkoutProgressAction, startLowEnergyWorkoutAction } from "@/app/workout-actions";
import { useProductAnalytics } from "@/components/analytics/analytics-provider";
import { isStoredWorkoutDraft } from "@/lib/workout/draft";
import { getElapsedWorkoutSeconds, getRestSeconds } from "@/lib/workout/timer";
import type { WorkoutCompletionInput, WorkoutDifficultyFeedback } from "@/lib/workout/schemas";

export type WorkoutExercise = {
  animationKey: string;
  commonMistakes: string[];
  exerciseId: string;
  estimatedSeconds: number;
  harderAlternative: WorkoutAlternative | null;
  initialCompletedDurationSeconds: number | null;
  initialCompletedReps: number | null;
  initialCompletedSets: number;
  initialReplacementExerciseId: string | null;
  initialSets: WorkoutDraftSet[];
  initialSkipped: boolean;
  instructions: string[];
  name: string;
  position: number;
  restSeconds: number;
  saferAlternative: WorkoutAlternative | null;
  sessionExerciseId: string;
  targetDurationSeconds: number | null;
  targetRepsMax: number | null;
  targetRepsMin: number | null;
  targetSets: number;
};

export type WorkoutAlternative = {
  animationKey: string;
  exerciseId: string;
  instructions: string[];
  name: string;
  slug: string;
};

export type WorkoutPlayerData = {
  estimatedMinutes: number;
  exercises: WorkoutExercise[];
  focus: string;
  sessionId: string;
  title: string;
};

export type WorkoutDraftSet = {
  completed: boolean;
  durationSeconds: number | null;
  repsCompleted: number | null;
  setNumber: number;
};

type DraftExercise = {
  completedDurationSeconds: number | null;
  completedReps: number | null;
  completedSets: number;
  exerciseId: string;
  position: number;
  replacementExerciseId: string | null;
  sessionExerciseId: string;
  sets: WorkoutDraftSet[];
  skipped: boolean;
};

type WorkoutDraft = {
  currentIndex: number;
  exercises: DraftExercise[];
  pausedAtMs: number | null;
  restUntilMs: number | null;
  sessionId: string;
  startedAtMs: number;
  status: "paused" | "ready" | "running";
  totalPausedMs: number;
};

function createInitialDraft(workout: WorkoutPlayerData, startedAtMs = 0): WorkoutDraft {
  return {
    currentIndex: 0,
    exercises: workout.exercises.map((exercise) => ({
      completedDurationSeconds: exercise.initialCompletedDurationSeconds,
      completedReps: exercise.initialCompletedReps,
      completedSets: exercise.initialCompletedSets,
      exerciseId: exercise.exerciseId,
      position: exercise.position,
      replacementExerciseId: exercise.initialReplacementExerciseId,
      sessionExerciseId: exercise.sessionExerciseId,
      sets: exercise.initialSets,
      skipped: exercise.initialSkipped
    })),
    pausedAtMs: null,
    restUntilMs: null,
    sessionId: workout.sessionId,
    startedAtMs,
    status: startedAtMs > 0 ? "running" : "ready",
    totalPausedMs: 0
  };
}

function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function formatTarget(exercise: WorkoutExercise): string {
  if (exercise.targetDurationSeconds) {
    return `${exercise.targetSets} set${exercise.targetSets === 1 ? "" : "s"} x ${exercise.targetDurationSeconds}s`;
  }

  if (exercise.targetRepsMin && exercise.targetRepsMax) {
    return `${exercise.targetSets} set${exercise.targetSets === 1 ? "" : "s"} x ${exercise.targetRepsMin}-${exercise.targetRepsMax} reps`;
  }

  return `${exercise.targetSets} set${exercise.targetSets === 1 ? "" : "s"}`;
}

function getLocalDate(): string {
  const date = new Date();
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 10);
}

export function WorkoutPlayer({ workout }: { workout: WorkoutPlayerData }) {
  const router = useRouter();
  const analytics = useProductAnalytics();
  const skipDialogRef = useRef<HTMLDialogElement>(null);
  const exitDialogRef = useRef<HTMLDialogElement>(null);
  const storageKey = `wtg-workout-draft:${workout.sessionId}`;
  const [storageReady, setStorageReady] = useState(false);
  const [nowMs, setNowMs] = useState(0);
  const [draft, setDraft] = useState<WorkoutDraft>(() => createInitialDraft(workout));
  const [setInputs, setSetInputs] = useState<Record<string, { durationSeconds: number; reps: number }>>({});
  const [statusMessage, setStatusMessage] = useState("");
  const [isFinishing, setIsFinishing] = useState(false);
  const [isStartingLowEnergy, setIsStartingLowEnergy] = useState(false);
  const [difficultyFeedback, setDifficultyFeedback] = useState<WorkoutDifficultyFeedback>("just_right");
  const currentExercise = workout.exercises[draft.currentIndex] ?? workout.exercises[0];
  const draftExercise = draft.exercises[draft.currentIndex] ?? draft.exercises[0];
  const displayedExercise = useMemo(() => {
    if (draftExercise?.replacementExerciseId && currentExercise?.saferAlternative?.exerciseId === draftExercise.replacementExerciseId) {
      return currentExercise.saferAlternative;
    }

    return currentExercise;
  }, [currentExercise, draftExercise?.replacementExerciseId]);
  const completedExerciseSets = draftExercise?.sets.filter((setLog) => setLog.completed).length ?? 0;
  const currentSetNumber = Math.min(completedExerciseSets + 1, currentExercise?.targetSets ?? 1);
  const allSetsComplete = completedExerciseSets >= (currentExercise?.targetSets ?? 1);
  const restSeconds = getRestSeconds(draft.restUntilMs, nowMs);
  const displayedNowMs = nowMs || draft.startedAtMs;
  const currentInput = currentExercise
    ? setInputs[currentExercise.sessionExerciseId] ?? {
        durationSeconds: currentExercise.targetDurationSeconds ?? currentExercise.estimatedSeconds,
        reps: currentExercise.targetRepsMax ?? currentExercise.targetRepsMin ?? 0
      }
    : { durationSeconds: 0, reps: 0 };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const stored = window.localStorage.getItem(storageKey);

      if (stored) {
        try {
          const parsed: unknown = JSON.parse(stored);

          if (isStoredWorkoutDraft(parsed, workout.sessionId)) {
            setDraft(parsed as WorkoutDraft);
            setStorageReady(true);
            return;
          }
        } catch {
          window.localStorage.removeItem(storageKey);
        }
      }

      setDraft(createInitialDraft(workout));
      setStorageReady(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [storageKey, workout]);

  useEffect(() => {
    if (!storageReady) {
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(draft));
  }, [draft, storageReady, storageKey]);

  useEffect(() => {
    const tick = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", onBeforeUnload);

    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  const setPaused = (paused: boolean) => {
    setDraft((current) => {
      if (current.status === "ready") {
        return current;
      }

      if (paused && current.status === "running") {
        return { ...current, pausedAtMs: Date.now(), status: "paused" };
      }

      if (!paused && current.status === "paused" && current.pausedAtMs) {
        analytics.capture("workout_resumed", { source: "workout_player" });
        return {
          ...current,
          pausedAtMs: null,
          status: "running",
          totalPausedMs: current.totalPausedMs + Date.now() - current.pausedAtMs
        };
      }

      return current;
    });
  };

  const startWorkoutTimer = () => {
    setDraft((current) => {
      if (current.status !== "ready") {
        return current;
      }

      analytics.capture("workout_started", { source: "workout_player" });
      return {
        ...current,
        pausedAtMs: null,
        startedAtMs: Date.now(),
        status: "running",
        totalPausedMs: 0
      };
    });
  };

  const persistDraft = (nextDraft: WorkoutDraft) => {
    void saveWorkoutProgressAction({
      exercises: nextDraft.exercises,
      workoutSessionId: workout.sessionId
    }).then((result) => {
      if (!result.ok) {
        setStatusMessage(result.message);
      }
    });
  };

  const commitDraft = (nextDraft: WorkoutDraft) => {
    setDraft(nextDraft);
    persistDraft(nextDraft);
  };

  const updateAndPersistCurrentExercise = (updater: (exercise: DraftExercise) => DraftExercise) => {
    const nextDraft: WorkoutDraft = {
      ...draft,
      exercises: draft.exercises.map((exercise, index) => (index === draft.currentIndex ? updater(exercise) : exercise))
    };
    commitDraft(nextDraft);
  };

  const markSetComplete = () => {
    if (!currentExercise || !draftExercise || allSetsComplete || draft.status === "ready") {
      return;
    }

    const setLog: WorkoutDraftSet = {
      completed: true,
      durationSeconds: currentExercise.targetDurationSeconds ? currentInput.durationSeconds : null,
      repsCompleted: currentExercise.targetDurationSeconds ? null : currentInput.reps,
      setNumber: currentSetNumber
    };

    const nextDraft: WorkoutDraft = {
      ...draft,
      exercises: draft.exercises.map((exercise, index) =>
        index === draft.currentIndex
          ? {
              ...exercise,
              completedDurationSeconds: currentExercise.targetDurationSeconds ? (exercise.completedDurationSeconds ?? 0) + currentInput.durationSeconds : exercise.completedDurationSeconds,
              completedReps: currentExercise.targetDurationSeconds ? exercise.completedReps : (exercise.completedReps ?? 0) + currentInput.reps,
              completedSets: exercise.completedSets + 1,
              sets: [...exercise.sets.filter((item) => item.setNumber !== setLog.setNumber), setLog]
            }
          : exercise
      )
    };

    commitDraft(nextDraft);

    if (currentSetNumber >= currentExercise.targetSets) {
      analytics.capture("exercise_completed", { source: "workout_player" });
    }

    if (currentSetNumber < currentExercise.targetSets) {
      setDraft((current) => ({ ...current, restUntilMs: Date.now() + currentExercise.restSeconds * 1000 }));
    }
  };

  const goToNextExercise = () => {
    setDraft((current) => ({
      ...current,
      currentIndex: Math.min(current.currentIndex + 1, workout.exercises.length - 1),
      restUntilMs: null
    }));
  };

  const applyRegression = () => {
    if (!currentExercise?.saferAlternative) {
      setStatusMessage("No easier alternative is listed for this exercise.");
      return;
    }

    updateAndPersistCurrentExercise((exercise) => ({
      ...exercise,
      replacementExerciseId: currentExercise.saferAlternative?.exerciseId ?? exercise.replacementExerciseId
    }));
    analytics.capture("exercise_replaced", { source: "workout_player" });
    setStatusMessage(`Switched this exercise to ${currentExercise.saferAlternative.name}.`);
  };

  const skipExercise = () => {
    const nextDraft: WorkoutDraft = {
      ...draft,
      currentIndex: Math.min(draft.currentIndex + 1, workout.exercises.length - 1),
      restUntilMs: null,
      exercises: draft.exercises.map((exercise, index) => (index === draft.currentIndex ? { ...exercise, skipped: true } : exercise))
    };
    commitDraft(nextDraft);
    analytics.capture("exercise_skipped", { source: "workout_player" });
    skipDialogRef.current?.close();
  };

  const finishWorkout = async () => {
    setIsFinishing(true);
    const totalSeconds = getElapsedWorkoutSeconds(draft, Date.now());
    const payload: WorkoutCompletionInput = {
      completedLocalDate: getLocalDate(),
      difficultyFeedback,
      exercises: draft.exercises,
      totalSeconds,
      workoutSessionId: workout.sessionId
    };
    const result = await completeWorkoutAction(payload);
    setIsFinishing(false);

    if (result.ok) {
      window.localStorage.removeItem(storageKey);
      router.push(`/app/workout/${workout.sessionId}/summary`);
      return;
    }

    setStatusMessage(result.message);
  };

  const discardAndExit = () => {
    window.localStorage.removeItem(storageKey);
    analytics.capture("workout_abandoned", { source: "workout_player" });
    router.push("/app");
  };

  const startLowEnergyMode = async () => {
    setIsStartingLowEnergy(true);
    await startLowEnergyWorkoutAction({ clientSessionId: window.crypto.randomUUID() });
  };

  if (!currentExercise || !draftExercise) {
    return (
      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6">
        <h1 className="text-3xl font-black">No exercises found.</h1>
        <p className="mt-3 text-[var(--muted)]">This workout session is empty.</p>
        <Link className="mt-6 inline-flex rounded-full bg-[var(--lime)] px-5 py-3 text-sm font-black text-[var(--dark-button)]" href="/app">
          Back to dashboard
        </Link>
      </section>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Guided workout</p>
            <h1 className="mt-2 text-3xl font-black sm:text-5xl">{workout.title}</h1>
            <p className="mt-3 text-[var(--muted)]">
              {workout.estimatedMinutes} min estimated - Exercise {draft.currentIndex + 1} of {workout.exercises.length}
            </p>
          </div>
          <div className="rounded-3xl bg-[var(--soft-lime)] px-5 py-4 text-center" role="timer" aria-live="polite" aria-label={`Workout elapsed time ${formatSeconds(getElapsedWorkoutSeconds(draft, displayedNowMs))}`}>
            <p className="text-sm font-black text-[var(--muted)]">{draft.status === "ready" ? "Ready" : "Elapsed"}</p>
            <p className="text-3xl font-black">{formatSeconds(getElapsedWorkoutSeconds(draft, displayedNowMs))}</p>
          </div>
        </div>

        {draft.status === "ready" ? (
          <section className="mt-8 rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5 sm:p-6">
            <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Before you begin</p>
            <h2 className="mt-3 text-2xl font-black">Read the first exercise, then start when you are ready.</h2>
            <p className="mt-3 max-w-2xl text-sm font-bold leading-6 text-[var(--muted)]">
              The workout timer is paused at 0:00. Take a moment to review the instructions, common mistakes, and safety reminder.
            </p>
            <button
              type="button"
              onClick={startWorkoutTimer}
              className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--lime)] px-6 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
            >
              Start workout timer
            </button>
          </section>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)]">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Current exercise</p>
            <h2 className="mt-2 text-4xl font-black">{displayedExercise.name}</h2>
            <p className="mt-3 text-lg font-bold text-[var(--muted)]">{formatTarget(currentExercise)}</p>
            <p className="mt-4 rounded-2xl bg-[var(--soft-lime)] p-4 text-sm font-bold leading-6">
              Safety reminder: move slowly, breathe, and stop this exercise if you feel sharp pain, dizziness, chest pain, or unusual shortness of breath.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-black">
                {currentExercise.targetDurationSeconds ? "Duration seconds" : "Reps this set"}
                <input
                type="number"
                  disabled={draft.status === "ready"}
                  min="0"
                  value={currentExercise.targetDurationSeconds ? currentInput.durationSeconds : currentInput.reps}
                  onChange={(event) => {
                    const nextValue = Number(event.target.value);
                    setSetInputs((current) => ({
                      ...current,
                      [currentExercise.sessionExerciseId]: currentExercise.targetDurationSeconds
                        ? { ...currentInput, durationSeconds: nextValue }
                        : { ...currentInput, reps: nextValue }
                    }));
                  }}
                className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] px-4 outline-none focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
              />
              </label>
              <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
                <p className="text-sm font-black text-[var(--muted)]">Set progress</p>
                <p className="mt-1 text-2xl font-black" aria-label={`${completedExerciseSets} of ${currentExercise.targetSets} sets complete`}>
                  {completedExerciseSets} / {currentExercise.targetSets}
                </p>
              </div>
            </div>

            {restSeconds > 0 ? (
              <div className="mt-5 rounded-3xl border border-[var(--border)] bg-white p-5" role="timer" aria-live="polite">
                <p className="text-sm font-black text-[var(--muted)]">Rest timer</p>
                <p className="mt-1 text-4xl font-black">{formatSeconds(restSeconds)}</p>
                <button
                  type="button"
                  onClick={() => setDraft((current) => ({ ...current, restUntilMs: null }))}
                  className="mt-3 rounded-full border border-[var(--border)] px-4 py-2 text-sm font-black hover:bg-[var(--soft-lime)]"
                >
                  Skip rest
                </button>
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={markSetComplete}
                disabled={draft.status === "ready" || allSetsComplete || restSeconds > 0}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Mark set complete
              </button>
              <button type="button" disabled={draft.status === "ready"} onClick={applyRegression} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black hover:bg-[var(--soft-lime)] disabled:cursor-not-allowed disabled:opacity-60">
                Too difficult
              </button>
              <button type="button" disabled={draft.status === "ready"} onClick={() => skipDialogRef.current?.showModal()} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black hover:bg-[var(--soft-lime)] disabled:cursor-not-allowed disabled:opacity-60">
                Skip exercise
              </button>
              {allSetsComplete && draft.currentIndex < workout.exercises.length - 1 ? (
                <button type="button" onClick={goToNextExercise} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--dark-button)] px-5 text-sm font-black text-white hover:bg-[var(--dark-button-hover)]">
                  Next exercise
                </button>
              ) : null}
            </div>

            {statusMessage ? <p className="mt-4 rounded-2xl border border-[var(--border)] bg-white p-4 text-sm font-bold text-[var(--muted)]">{statusMessage}</p> : null}
          </div>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-xl font-black">Instructions</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm font-bold leading-6 text-[var(--muted)]">
            {displayedExercise.instructions.map((instruction) => (
              <li key={instruction}>{instruction}</li>
            ))}
          </ol>
        </section>
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-xl font-black">Common mistakes</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm font-bold leading-6 text-[var(--muted)]">
            {currentExercise.commonMistakes.map((mistake) => (
              <li key={mistake}>{mistake}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-xl font-black">Alternatives</h2>
          <div className="mt-4 grid gap-3 text-sm font-bold text-[var(--muted)]">
            <p>Easier: {currentExercise.saferAlternative?.name ?? "Not listed"}</p>
            <p>Harder: {currentExercise.harderAlternative?.name ?? "Not listed"}</p>
          </div>
        </section>
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5">
          <h2 className="text-xl font-black">Low-energy mode</h2>
          <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">Switch to seven gentle minutes. It still counts as habit practice and is tracked separately.</p>
          <button
            type="button"
            onClick={startLowEnergyMode}
            disabled={isStartingLowEnergy}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--dark-button)] px-5 text-sm font-black text-white hover:bg-[var(--dark-button-hover)] disabled:opacity-60"
          >
            {isStartingLowEnergy ? "Starting..." : "Start 7-minute reset"}
          </button>
        </section>
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-xl font-black">Workout controls</h2>
          <fieldset className="mt-4">
            <legend className="text-sm font-black text-[var(--muted)]">How did this feel?</legend>
            <div className="mt-3 grid gap-2">
              {[
                { label: "Too easy", value: "too_easy" },
                { label: "Just right", value: "just_right" },
                { label: "Too hard", value: "too_hard" }
              ].map((option) => (
                <label key={option.value} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[var(--border)] px-4 py-3 text-sm font-black hover:bg-[var(--soft-lime)]">
                  <input
                    type="radio"
                    name="difficultyFeedback"
                    value={option.value}
                    checked={difficultyFeedback === option.value}
                    onChange={() => setDifficultyFeedback(option.value as WorkoutDifficultyFeedback)}
                    className="size-4 accent-[var(--lime)]"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4 grid gap-3">
            <button type="button" disabled={draft.status === "ready"} onClick={() => setPaused(draft.status === "running")} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] px-5 text-sm font-black hover:bg-[var(--soft-lime)] disabled:cursor-not-allowed disabled:opacity-60">
              {draft.status === "running" ? "Pause workout" : "Resume workout"}
            </button>
            <button type="button" onClick={finishWorkout} disabled={draft.status === "ready" || isFinishing} className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] hover:bg-[#70c94d] disabled:opacity-60">
              {isFinishing ? "Finishing..." : "Finish workout"}
            </button>
            <button type="button" onClick={() => exitDialogRef.current?.showModal()} className="danger-action inline-flex min-h-11 items-center justify-center rounded-full border px-5 text-sm font-black">
              Exit workout
            </button>
          </div>
        </section>
      </aside>

      <dialog ref={skipDialogRef} aria-labelledby="skip-exercise-title" className="w-[min(92vw,30rem)] rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--ink)] backdrop:bg-black/30">
        <div className="p-6">
          <h2 id="skip-exercise-title" className="text-2xl font-black">Skip this exercise?</h2>
          <p className="mt-3 leading-7 text-[var(--muted)]">This marks the exercise as skipped in this draft. You can still finish the workout.</p>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => skipDialogRef.current?.close()} className="danger-action rounded-full border px-5 py-3 text-sm font-black">
              Keep going
            </button>
            <button type="button" onClick={skipExercise} className="rounded-full bg-[var(--lime)] px-5 py-3 text-sm font-black text-[var(--dark-button)]">
              Skip exercise
            </button>
          </div>
        </div>
      </dialog>

      <dialog ref={exitDialogRef} aria-labelledby="exit-workout-title" className="w-[min(92vw,30rem)] rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--ink)] backdrop:bg-black/30">
        <div className="p-6">
          <h2 id="exit-workout-title" className="text-2xl font-black">Exit workout?</h2>
          <p className="mt-3 leading-7 text-[var(--muted)]">Your in-progress draft is saved on this device. You can return to this session and continue after refresh or brief closure.</p>
          <div className="mt-6 flex flex-col gap-3">
            <button type="button" onClick={() => router.push("/app")} className="rounded-full bg-[var(--lime)] px-5 py-3 text-sm font-black text-[var(--dark-button)]">
              Save draft and exit
            </button>
            <button type="button" onClick={discardAndExit} className="danger-action rounded-full border px-5 py-3 text-sm font-black">
              Discard draft and exit
            </button>
            <button type="button" onClick={() => exitDialogRef.current?.close()} className="danger-action rounded-full border px-5 py-3 text-sm font-black">
              Stay in workout
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
