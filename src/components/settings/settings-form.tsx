"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { updateSettingsAction, type AppActionState } from "@/app/app-actions";
import { FormStatus } from "@/components/auth/form-status";
import { settingsSchema, type SettingsInput } from "@/lib/app/schemas";
import { findTimezoneCountryCode, normalizeTimezone, TIMEZONE_COUNTRIES } from "@/lib/timezones";
import { cn } from "@/lib/utils";

type SettingsFormProps = {
  defaults: SettingsInput;
};

const goalOptions: Array<{ label: string; value: SettingsInput["fitnessGoal"] }> = [
  { label: "Build consistency", value: "start_moving" },
  { label: "Get stronger", value: "build_strength" },
  { label: "Improve energy", value: "more_energy" },
  { label: "Lose weight", value: "fat_loss_support" }
];

const timeQuickPicks = [5, 10, 20, 30, 45, 60];
const dayOptions: Array<3 | 4 | 5> = [3, 4, 5];
const equipmentOptions: Array<{ label: string; value: SettingsInput["equipment"][number] }> = [
  { label: "No equipment", value: "none" },
  { label: "Resistance band", value: "resistance band" },
  { label: "Dumbbells", value: "dumbbells" },
  { label: "Yoga mat", value: "yoga mat" },
  { label: "Jump rope", value: "jump rope" },
  { label: "Kettlebell", value: "kettlebell" },
  { label: "Pull-up bar", value: "pull-up bar" },
  { label: "Foam roller", value: "foam roller" },
  { label: "Step platform", value: "step platform" },
  { label: "Ankle weights", value: "ankle weights" },
  { label: "Core sliders", value: "core sliders" },
  { label: "Sturdy chair", value: "sturdy chair" },
  { label: "Towel", value: "towel" }
];

const weekdays = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 }
];

const defaultSchedules: Record<3 | 4 | 5, number[]> = {
  3: [1, 3, 5],
  4: [1, 2, 4, 6],
  5: [1, 2, 3, 5, 6]
};

const initialState: AppActionState = { ok: false, message: "" };

function InlineError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-2 text-sm font-bold text-red-700">{message}</p>;
}

function GlobeDisplay({ countryName, flag, timezoneLabel }: { countryName: string; flag: string; timezoneLabel: string }) {
  return (
    <div className="flex h-full min-h-52 flex-col justify-between border border-[var(--border)] bg-[var(--soft-lime)] p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Local time</p>
          <p className="mt-2 text-2xl font-black">{countryName}</p>
        </div>
        <span className="text-4xl" aria-hidden="true">
          {flag}
        </span>
      </div>
      <svg className="mx-auto my-5 h-28 w-28" viewBox="0 0 120 120" role="img" aria-labelledby="timezone-globe-title">
        <title id="timezone-globe-title">Globe timezone selector</title>
        <circle cx="60" cy="60" r="50" fill="var(--surface)" stroke="var(--ink)" strokeWidth="4" />
        <path d="M20 60h80M60 10c16 14 24 30 24 50s-8 36-24 50M60 10C44 24 36 40 36 60s8 36 24 50" fill="none" stroke="var(--muted)" strokeWidth="3" />
        <path d="M26 38c18 8 50 8 68 0M26 82c18-8 50-8 68 0" fill="none" stroke="var(--border)" strokeWidth="3" />
        <path d="M72 46h18l8 8v22l-8 8H72l-8-8V54z" fill="var(--lime)" stroke="var(--ink)" strokeLinejoin="bevel" strokeWidth="3" />
      </svg>
      <p className="text-sm font-bold leading-6 text-[var(--muted)]">{timezoneLabel}</p>
    </div>
  );
}

export function SettingsForm({ defaults }: SettingsFormProps) {
  const [state, setState] = useState<AppActionState>(initialState);
  const normalizedDefaultTimezone = normalizeTimezone(defaults.timezone);
  const [selectedCountryCode, setSelectedCountryCode] = useState(() => findTimezoneCountryCode(normalizedDefaultTimezone));
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    setValue
  } = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { ...defaults, timezone: normalizedDefaultTimezone }
  });

  const fitnessGoal = useWatch({ control, name: "fitnessGoal" });
  const analyticsConsent = useWatch({ control, name: "analyticsConsent" });
  const minutesPerSession = useWatch({ control, name: "minutesPerSession" });
  const equipment = useWatch({ control, name: "equipment" });
  const daysPerWeek = useWatch({ control, name: "daysPerWeek" });
  const weeklySchedule = useWatch({ control, name: "weeklySchedule" });
  const timezone = useWatch({ control, name: "timezone" });
  const selectedCountry = useMemo(() => {
    return TIMEZONE_COUNTRIES.find((country) => country.countryCode === selectedCountryCode) ?? TIMEZONE_COUNTRIES[0];
  }, [selectedCountryCode]);
  const selectedTimezoneLabel = selectedCountry.timezones.find((item) => item.value === timezone)?.label ?? selectedCountry.timezones[0]?.label ?? "Selected timezone";

  useEffect(() => {
    if (weeklySchedule.length !== daysPerWeek) {
      setValue("weeklySchedule", defaultSchedules[daysPerWeek], { shouldValidate: true });
    }
  }, [daysPerWeek, setValue, weeklySchedule.length]);

  const toggleEquipment = (value: SettingsInput["equipment"][number]) => {
    if (value === "none") {
      setValue("equipment", ["none"], { shouldValidate: true });
      return;
    }

    const next = equipment.includes(value) ? equipment.filter((item) => item !== value) : [...equipment.filter((item) => item !== "none"), value];
    setValue("equipment", next.length > 0 ? next : ["none"], { shouldValidate: true });
  };

  const toggleWeekday = (day: number) => {
    const next = weeklySchedule.includes(day) ? weeklySchedule.filter((item) => item !== day) : [...weeklySchedule, day].sort((left, right) => left - right);
    setValue("weeklySchedule", next, { shouldValidate: true });
  };

  const chooseCountry = (countryCode: string) => {
    const nextCountry = TIMEZONE_COUNTRIES.find((country) => country.countryCode === countryCode) ?? TIMEZONE_COUNTRIES[0];
    const nextTimezone = nextCountry.timezones[0]?.value ?? "Asia/Kolkata";
    setSelectedCountryCode(nextCountry.countryCode);
    setValue("timezone", nextTimezone, { shouldValidate: true });
  };

  const onSubmit: SubmitHandler<SettingsInput> = async (values) => {
    setState(await updateSettingsAction(values));
  };

  return (
    <form className="space-y-8 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormStatus message={state.message} ok={state.ok} />
      <section className="rounded-3xl bg-[var(--soft-lime)] p-5">
        <label className="checkbox-row flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={analyticsConsent}
            onChange={(event) => setValue("analyticsConsent", event.target.checked, { shouldValidate: true })}
            className="mt-1 size-4 accent-[var(--lime)]"
          />
          <span>
            <span className="block text-lg font-black">Help improve WTG with privacy-aware analytics</span>
            <span className="mt-2 block text-sm font-bold leading-6 text-[var(--muted)]">
              We only track limited product events. We do not send names, emails, workout notes, body measurements, or private health details.
            </span>
          </span>
        </label>
      </section>
      <div>
        <label className="text-sm font-black text-[var(--ink)]" htmlFor="displayName">
          Display name
        </label>
        <input
          id="displayName"
          type="text"
          autoComplete="name"
          className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-4 text-base outline-none transition focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
          {...register("displayName")}
        />
        <InlineError message={errors.displayName?.message} />
      </div>

      <fieldset>
        <legend className="text-sm font-black text-[var(--ink)]">Goal</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {goalOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-3xl border p-4 font-black transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
                fitnessGoal === option.value ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
              )}
            >
              <input className="sr-only" type="radio" value={option.value} checked={fitnessGoal === option.value} onChange={() => setValue("fitnessGoal", option.value, { shouldValidate: true })} />
              {option.label}
            </label>
          ))}
        </div>
        <InlineError message={errors.fitnessGoal?.message} />
      </fieldset>

      <fieldset>
        <legend className="text-sm font-black text-[var(--ink)]">Time available</legend>
        <div className="mt-3 rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <p className="text-sm font-bold leading-6 text-[var(--muted)]">Choose a realistic normal-day session length.</p>
            <output htmlFor="settingsMinutesPerSession" className="inline-flex min-h-12 min-w-28 items-center justify-center rounded-2xl bg-[var(--surface)] px-4 text-2xl font-black">
              {minutesPerSession} min
            </output>
          </div>
          <input
            id="settingsMinutesPerSession"
            aria-label="Minutes available per workout"
            type="range"
            min="5"
            max="60"
            step="5"
            value={minutesPerSession}
            onChange={(event) => setValue("minutesPerSession", Number(event.target.value), { shouldValidate: true })}
            className="time-slider mt-6 h-3 w-full cursor-pointer appearance-none rounded-full bg-[var(--border)] accent-[var(--lime)]"
            style={{ ["--slider-progress" as string]: `${((minutesPerSession - 5) / 55) * 100}%` }}
          />
          <div className="mt-3 flex justify-between text-xs font-black text-[var(--muted)]">
            <span>5 min</span>
            <span>1 hr</span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {timeQuickPicks.map((minutes) => (
              <button
                key={minutes}
                type="button"
                onClick={() => setValue("minutesPerSession", minutes, { shouldValidate: true })}
                className={cn(
                  "inline-flex min-h-11 items-center justify-center rounded-full border px-4 text-sm font-black transition hover:border-[var(--lime)] hover:bg-[var(--surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]",
                  minutesPerSession === minutes ? "border-[var(--lime)] bg-[var(--surface)] text-[var(--ink)]" : "border-[var(--border)] bg-transparent text-[var(--muted)]"
                )}
              >
                {minutes === 60 ? "1 hr" : `${minutes} min`}
              </button>
            ))}
          </div>
        </div>
        <InlineError message={errors.minutesPerSession?.message} />
      </fieldset>

      <fieldset>
        <legend className="text-sm font-black text-[var(--ink)]">Equipment</legend>
        <p className="mt-2 text-sm font-bold leading-6 text-[var(--muted)]">Select what you already have. Future recommendations can use this, but WTG still works without equipment.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {equipmentOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-3xl border p-4 font-black transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
                equipment.includes(option.value) ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
              )}
            >
              <input className="sr-only" type="checkbox" checked={equipment.includes(option.value)} onChange={() => toggleEquipment(option.value)} />
              {option.label}
            </label>
          ))}
        </div>
        <InlineError message={errors.equipment?.message} />
      </fieldset>

      <fieldset>
        <legend className="text-sm font-black text-[var(--ink)]">Workout schedule</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {dayOptions.map((option) => (
            <label
              key={option}
              className={cn(
                "cursor-pointer rounded-3xl border p-4 text-center font-black transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
                daysPerWeek === option ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
              )}
            >
              <input className="sr-only" type="radio" checked={daysPerWeek === option} onChange={() => setValue("daysPerWeek", option, { shouldValidate: true })} />
              {option} days
            </label>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-7">
          {weekdays.map((weekday) => (
            <label
              key={weekday.value}
              className={cn(
                "cursor-pointer rounded-2xl border px-3 py-4 text-center text-sm font-black transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
                weeklySchedule.includes(weekday.value) ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
              )}
            >
              <input className="sr-only" type="checkbox" checked={weeklySchedule.includes(weekday.value)} onChange={() => toggleWeekday(weekday.value)} />
              {weekday.label}
            </label>
          ))}
        </div>
        <InlineError message={errors.weeklySchedule?.message ?? errors.daysPerWeek?.message} />
      </fieldset>

      <fieldset>
        <legend className="text-sm font-black text-[var(--ink)]">Timezone</legend>
        <div className="mt-3 grid gap-5 lg:grid-cols-[18rem_1fr]">
          <GlobeDisplay countryName={selectedCountry.countryName} flag={selectedCountry.flag} timezoneLabel={selectedTimezoneLabel} />
          <div className="grid gap-5 border border-[var(--border)] bg-white p-5">
            <div>
              <label className="text-sm font-black text-[var(--ink)]" htmlFor="timezoneCountry">
                Country
              </label>
              <select
                id="timezoneCountry"
                value={selectedCountryCode}
                onChange={(event) => chooseCountry(event.target.value)}
                className="mt-2 min-h-12 w-full border border-[var(--border)] bg-white px-4 text-base font-bold outline-none transition focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
              >
                {TIMEZONE_COUNTRIES.map((country) => (
                  <option key={country.countryCode} value={country.countryCode}>
                    {country.flag} {country.countryName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-black text-[var(--ink)]" htmlFor="timezone">
                Timezone
              </label>
              <select
                id="timezone"
                value={timezone}
                onChange={(event) => setValue("timezone", event.target.value, { shouldValidate: true })}
                className="mt-2 min-h-12 w-full border border-[var(--border)] bg-white px-4 text-base font-bold outline-none transition focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
              >
                {selectedCountry.timezones.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label} - {item.value}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-sm font-bold leading-6 text-[var(--muted)]">WTG uses this for workout schedules, streaks, and reminders.</p>
            </div>
          </div>
        </div>
        <InlineError message={errors.timezone?.message} />
      </fieldset>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? "Saving..." : "Save settings"}
      </button>
    </form>
  );
}
