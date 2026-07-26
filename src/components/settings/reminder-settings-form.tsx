"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { updateReminderSettingsAction, type AppActionState } from "@/app/app-actions";
import { FormStatus } from "@/components/auth/form-status";
import { reminderSettingsSchema, type ReminderSettingsInput } from "@/lib/app/schemas";
import { cn } from "@/lib/utils";

type ReminderSettingsFormProps = {
  defaults: ReminderSettingsInput;
};

const weekdays = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 }
];

const initialState: AppActionState = { ok: false, message: "" };

function InlineError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-2 text-sm font-bold text-red-700">{message}</p>;
}

function BrowserNotificationHelper() {
  const [permission, setPermission] = useState<NotificationPermission | "not_checked" | "unsupported">("not_checked");

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      setPermission("unsupported");
      return;
    }

    if (window.Notification.permission === "default") {
      setPermission(await window.Notification.requestPermission());
      return;
    }

    setPermission(window.Notification.permission);
  };

  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <h2 className="text-xl font-black">Browser notification helper</h2>
      <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">
        Optional convenience while this site is open. Browser notifications are not a reliable reminder method after the browser or device closes.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={requestPermission}
          disabled={permission === "granted" || permission === "unsupported"}
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black hover:bg-[var(--soft-lime)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {permission === "granted" ? "Permission granted" : "Check permission"}
        </button>
        <p className="text-sm font-bold text-[var(--muted)]">Status: {permission === "not_checked" ? "not checked" : permission}</p>
      </div>
    </section>
  );
}

export function ReminderSettingsForm({ defaults }: ReminderSettingsFormProps) {
  const [state, setState] = useState<AppActionState>(initialState);
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setValue
  } = useForm<ReminderSettingsInput>({
    resolver: zodResolver(reminderSettingsSchema),
    defaultValues: defaults
  });
  const enabled = useWatch({ control, name: "enabled" });
  const emailOptIn = useWatch({ control, name: "emailOptIn" });
  const reminderDays = useWatch({ control, name: "reminderDays" });
  const timezone = useWatch({ control, name: "timezone" });
  const selectedDaysLabel = useMemo(() => {
    const selected = weekdays.filter((weekday) => reminderDays.includes(weekday.value)).map((weekday) => weekday.label);
    return selected.length > 0 ? selected.join(", ") : "No weekdays selected";
  }, [reminderDays]);

  const toggleDay = (day: number) => {
    const next = reminderDays.includes(day) ? reminderDays.filter((item) => item !== day) : [...reminderDays, day].sort((left, right) => left - right);
    setValue("reminderDays", next, { shouldValidate: true });
  };

  const onSubmit: SubmitHandler<ReminderSettingsInput> = async (values) => {
    setState(await updateReminderSettingsAction(values));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
      <form className="space-y-8 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormStatus message={state.message} ok={state.ok} />

        <section className="rounded-3xl bg-[var(--soft-lime)] p-5">
          <h2 className="text-2xl font-black">Email reminders</h2>
          <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">
            Email is the reliable website reminder method. Browser reminders are only a convenience while the site is open.
          </p>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          <label
            className={cn(
              "checkbox-row cursor-pointer rounded-3xl border p-4 font-black transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
              enabled ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
            )}
          >
            <input className="mr-3 size-4 accent-[var(--lime)]" type="checkbox" checked={enabled} onChange={(event) => setValue("enabled", event.target.checked, { shouldValidate: true })} />
            Enable reminders
          </label>
          <label
            className={cn(
              "checkbox-row cursor-pointer rounded-3xl border p-4 font-black transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
              emailOptIn ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
            )}
          >
            <input className="mr-3 size-4 accent-[var(--lime)]" type="checkbox" checked={emailOptIn} onChange={(event) => setValue("emailOptIn", event.target.checked, { shouldValidate: true })} />
            Send by email
          </label>
        </div>
        <InlineError message={errors.enabled?.message ?? errors.emailOptIn?.message} />

        <fieldset>
          <legend className="text-sm font-black text-[var(--ink)]">Reminder weekdays</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-7">
            {weekdays.map((weekday) => (
              <label
                key={weekday.value}
                className={cn(
                  "cursor-pointer rounded-2xl border px-3 py-4 text-center text-sm font-black transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
                  reminderDays.includes(weekday.value) ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
                )}
              >
                <input className="sr-only" type="checkbox" checked={reminderDays.includes(weekday.value)} onChange={() => toggleDay(weekday.value)} />
                {weekday.label}
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm font-bold text-[var(--muted)]">Selected: {selectedDaysLabel}</p>
          <InlineError message={errors.reminderDays?.message} />
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-sm font-black text-[var(--ink)]" htmlFor="reminderTime">
              Local reminder time
            </label>
            <input
              id="reminderTime"
              type="time"
              className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 text-base outline-none transition focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
              {...register("reminderTime")}
            />
            <InlineError message={errors.reminderTime?.message} />
          </div>
          <div>
            <label className="text-sm font-black text-[var(--ink)]" htmlFor="timezone">
              Timezone
            </label>
            <input
              id="timezone"
              type="text"
              readOnly
              className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--soft-lime)] px-4 text-base font-bold outline-none"
              {...register("timezone")}
            />
            <p className="mt-2 text-sm font-bold text-[var(--muted)]">Timezone comes from your profile settings: {timezone}.</p>
            <InlineError message={errors.timezone?.message} />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? "Saving..." : "Save reminders"}
        </button>
      </form>

      <aside className="space-y-4">
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-xl font-black">What gets sent?</h2>
          <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">
            A short, friendly email if you have not completed a workout or low-energy session on that local calendar day.
          </p>
        </section>
        <BrowserNotificationHelper />
      </aside>
    </div>
  );
}
