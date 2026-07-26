"use client";

import { useRef, useState } from "react";
import { switchProgramAction, type AppActionState } from "@/app/app-actions";
import { FormStatus } from "@/components/auth/form-status";

type PlanSwitcherProps = {
  activeProgramId: string | null;
  programId: string;
  programTitle: string;
};

const initialState: AppActionState = { ok: false, message: "" };

export function PlanSwitcher({ activeProgramId, programId, programTitle }: PlanSwitcherProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<AppActionState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isActive = activeProgramId === programId;

  const confirmSwitch = async () => {
    setIsSubmitting(true);
    setState(await switchProgramAction({ programId }));
    setIsSubmitting(false);
    dialogRef.current?.close();
  };

  return (
    <>
      <FormStatus message={state.message} ok={state.ok} />
      <button
        type="button"
        disabled={isActive || isSubmitting}
        onClick={() => dialogRef.current?.showModal()}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isActive ? "Current plan" : "Switch to this plan"}
      </button>
      <dialog
        ref={dialogRef}
        aria-describedby={`switch-plan-description-${programId}`}
        aria-labelledby={`switch-plan-title-${programId}`}
        className="w-[min(92vw,30rem)] rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--ink)] backdrop:bg-black/30"
      >
        <div className="p-6">
          <h2 id={`switch-plan-title-${programId}`} className="text-2xl font-black">
            Switch to {programTitle}?
          </h2>
          <p id={`switch-plan-description-${programId}`} className="mt-3 leading-7 text-[var(--muted)]">
            Your completed workouts stay in history. WTG will archive your current active plan and start this one as the only active plan.
          </p>
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
            >
              Keep current plan
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={confirmSwitch}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Switching..." : "Yes, switch"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
