"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { deleteAccountAction, type AppActionState } from "@/app/app-actions";
import { FormStatus } from "@/components/auth/form-status";
import { accountDeletionSchema, type AccountDeletionInput } from "@/lib/app/schemas";

const initialState: AppActionState = { ok: false, message: "" };

type DataControlsProps = {
  deletionEnabled: boolean;
};

export function DataControls({ deletionEnabled }: DataControlsProps) {
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setError,
    setValue
  } = useForm<AccountDeletionInput>({
    defaultValues: { confirmation: "" },
    resolver: zodResolver(accountDeletionSchema)
  });
  const confirmation = useWatch({ control, name: "confirmation" });
  const onSubmit: SubmitHandler<AccountDeletionInput> = async (values) => {
    const result = deletionEnabled ? await deleteAccountAction(values) : { ok: false, message: "Account deletion needs server admin configuration before it can run." };

    if (!result.ok) {
      setError("confirmation", { message: result.message });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Export</p>
        <h2 className="mt-3 text-2xl font-black">Download your WTG data.</h2>
        <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">
          The export includes your profile, active and past program records, workout sessions, exercise logs, set logs, and reminder preferences as JSON.
        </p>
        <a
          href="/app/settings/data/export"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
        >
          Export JSON
        </a>
      </section>

      <section className="rounded-[2rem] border border-red-200 bg-white p-6">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-red-700">Permanent deletion</p>
        <h2 className="mt-3 text-2xl font-black">Delete your account.</h2>
        <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">
          This permanently deletes your WTG profile, workout history, exercise logs, reminder settings, and sign-in account. Deleted data cannot be restored.
        </p>
        {!deletionEnabled ? (
          <p className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--soft-lime)] p-4 text-sm font-bold leading-6 text-[var(--ink)]">
            Account deletion is not enabled until server admin configuration is complete.
          </p>
        ) : null}
        <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormStatus message={initialState.message} ok={initialState.ok} />
          <div>
            <label className="text-sm font-black text-[var(--ink)]" htmlFor="delete-confirmation">
              Type DELETE MY ACCOUNT to confirm
            </label>
            <input
              id="delete-confirmation"
              type="text"
              autoComplete="off"
              className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 text-base outline-none transition focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
              {...register("confirmation")}
            />
            {errors.confirmation?.message ? <p className="mt-2 text-sm font-bold text-red-700">{errors.confirmation.message}</p> : null}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setValue("confirmation", "", { shouldValidate: true })}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={!deletionEnabled || isSubmitting || confirmation !== "DELETE MY ACCOUNT"}
              className="danger-action inline-flex min-h-12 items-center justify-center rounded-full border px-5 text-sm font-black transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--danger)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Deleting..." : "Request permanent deletion"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
