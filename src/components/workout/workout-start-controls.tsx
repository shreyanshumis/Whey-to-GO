"use client";

import { useState, useTransition } from "react";
import { startLowEnergyWorkoutAction, startProgramDayWorkoutAction } from "@/app/workout-actions";

type WorkoutStartControlsProps = {
  canStartProgramWorkout: boolean;
  programDayId: string | null;
  userProgramId: string;
};

export function WorkoutStartControls({ canStartProgramWorkout, programDayId, userProgramId }: WorkoutStartControlsProps) {
  const [isPending, startTransition] = useTransition();
  const [pendingAction, setPendingAction] = useState<"low_energy" | "program" | null>(null);

  const startProgram = () => {
    if (!programDayId) {
      return;
    }

    setPendingAction("program");
    startTransition(() => {
      void startProgramDayWorkoutAction({
        clientSessionId: window.crypto.randomUUID(),
        programDayId,
        userProgramId
      });
    });
  };

  const startLowEnergy = () => {
    setPendingAction("low_energy");
    startTransition(() => {
      void startLowEnergyWorkoutAction({
        clientSessionId: window.crypto.randomUUID()
      });
    });
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {canStartProgramWorkout ? (
        <button
          type="button"
          onClick={startProgram}
          disabled={isPending}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--lime)] px-6 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:opacity-60 sm:w-auto"
        >
          {isPending && pendingAction === "program" ? "Starting..." : "Start Workout"}
        </button>
      ) : null}
      <button
        type="button"
        onClick={startLowEnergy}
        disabled={isPending}
        className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--border)] bg-white px-6 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:opacity-60"
      >
        {isPending && pendingAction === "low_energy" ? "Starting reset..." : "Low-energy alternative"}
      </button>
    </div>
  );
}
