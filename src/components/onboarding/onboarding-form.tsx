"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch, type FieldPath, type SubmitHandler } from "react-hook-form";
import { completeOnboardingAction, type ActionState } from "@/app/auth-actions";
import { FormStatus } from "@/components/auth/form-status";
import { onboardingSchema, type OnboardingInput } from "@/lib/auth/schemas";
import { cn } from "@/lib/utils";

type Option<TValue extends string | number> = {
  description?: string;
  label: string;
  value: TValue;
};

const goalOptions: Array<Option<OnboardingInput["fitnessGoal"]>> = [
  { label: "Build consistency", value: "build_consistency", description: "Make movement feel repeatable." },
  { label: "Get stronger", value: "get_stronger", description: "Start with simple strength basics." },
  { label: "Improve energy", value: "improve_energy", description: "Use gentle resets and mobility." },
  { label: "Lose weight", value: "lose_weight", description: "Begin with low-impact cardio habits." }
];

const experienceOptions: Array<Option<OnboardingInput["experienceLevel"]>> = [
  { label: "Complete beginner", value: "complete_beginner" },
  { label: "Some experience", value: "some_experience" }
];

const timeQuickPicks = [5, 10, 20, 30, 45, 60];

const equipmentOptions: Array<Option<OnboardingInput["equipment"][number]>> = [
  { label: "No equipment", value: "none", description: "Start with bodyweight only." },
  { label: "Resistance band", value: "resistance_band", description: "Light strength and mobility." },
  { label: "Dumbbells", value: "dumbbells", description: "Simple home strength work." },
  { label: "Yoga mat", value: "yoga_mat", description: "Floor comfort and stretching." },
  { label: "Jump rope", value: "jump_rope", description: "Optional cardio gear." },
  { label: "Kettlebell", value: "kettlebell", description: "Strength option for later." },
  { label: "Pull-up bar", value: "pull_up_bar", description: "Upper-body option for later." },
  { label: "Foam roller", value: "foam_roller", description: "Recovery and mobility." },
  { label: "Step platform", value: "step_platform", description: "Low step-ups and cardio." },
  { label: "Ankle weights", value: "ankle_weights", description: "Gentle resistance option." },
  { label: "Core sliders", value: "core_sliders", description: "Core work when ready." },
  { label: "Sturdy chair", value: "sturdy_chair", description: "Useful for beginner support." },
  { label: "Towel", value: "towel", description: "Stretching or slider substitute." }
];

const dayOptions: Array<Option<3 | 4 | 5>> = [
  { label: "3 days per week", value: 3 },
  { label: "4 days per week", value: 4 },
  { label: "5 days per week", value: 5 }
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

const stepFields: Array<Array<FieldPath<OnboardingInput>>> = [
  ["fitnessGoal"],
  ["experienceLevel"],
  ["minutesPerSession"],
  ["equipment"],
  ["daysPerWeek", "weeklySchedule"]
];

const initialState: ActionState = { ok: false, message: "" };

function OptionButton<TValue extends string | number>({
  checked,
  description,
  label,
  name,
  onChange,
  value
}: Option<TValue> & {
  checked: boolean;
  name: string;
  onChange: () => void;
}) {
  return (
    <label
      className={cn(
        "block cursor-pointer rounded-3xl border p-5 transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
        checked ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
      )}
    >
      <input className="sr-only" type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      <span className="text-lg font-black">{label}</span>
      {description ? <span className="mt-2 block leading-6 text-[var(--muted)]">{description}</span> : null}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-3 text-sm font-bold text-red-700">{message}</p>;
}

export function OnboardingForm() {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<ActionState>(initialState);
  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    setValue,
    trigger
  } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      fitnessGoal: "build_consistency",
      experienceLevel: "complete_beginner",
      minutesPerSession: 20,
      equipment: ["none"],
      daysPerWeek: 3,
      weeklySchedule: defaultSchedules[3]
    }
  });

  const fitnessGoal = useWatch({ control, name: "fitnessGoal" });
  const experienceLevel = useWatch({ control, name: "experienceLevel" });
  const minutesPerSession = useWatch({ control, name: "minutesPerSession" });
  const equipment = useWatch({ control, name: "equipment" });
  const daysPerWeek = useWatch({ control, name: "daysPerWeek" });
  const weeklySchedule = useWatch({ control, name: "weeklySchedule" });
  const maxStep = stepFields.length - 1;

  useEffect(() => {
    setValue("weeklySchedule", defaultSchedules[daysPerWeek], { shouldValidate: true });
  }, [daysPerWeek, setValue]);

  const heading = useMemo(() => {
    return ["What is your main goal?", "Current experience", "How much time do you have?", "Available equipment", "Workout schedule"][step];
  }, [step]);

  const goNext = async () => {
    const valid = await trigger(stepFields[step]);

    if (valid) {
      setStep((current) => Math.min(current + 1, maxStep));
    }
  };

  const onSubmit: SubmitHandler<OnboardingInput> = async (values) => {
    setState(await completeOnboardingAction(values));
  };

  const toggleEquipment = (value: OnboardingInput["equipment"][number]) => {
    if (value === "none") {
      setValue("equipment", ["none"], { shouldValidate: true });
      return;
    }

    const next = equipment.includes(value) ? equipment.filter((item) => item !== value) : [...equipment.filter((item) => item !== "none"), value];
    setValue("equipment", next.length > 0 ? next : ["none"], { shouldValidate: true });
  };

  const toggleWeekday = (day: number) => {
    const hasDay = weeklySchedule.includes(day);
    const next = hasDay ? weeklySchedule.filter((item) => item !== day) : [...weeklySchedule, day].sort((left, right) => left - right);
    setValue("weeklySchedule", next, { shouldValidate: true });
  };

  return (
    <form className="mt-8 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Step {step + 1} of 5</p>
        <p className="rounded-full bg-[var(--soft-lime)] px-3 py-1 text-sm font-black">{Math.round(((step + 1) / 5) * 100)}%</p>
      </div>
      <h2 className="text-3xl font-black">{heading}</h2>
      <div className="mt-6">
        {step === 0 ? (
          <fieldset>
            <legend className="sr-only">Main goal</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {goalOptions.map((option) => (
                <OptionButton
                  key={option.value}
                  {...option}
                  name="fitnessGoal"
                  checked={fitnessGoal === option.value}
                  onChange={() => setValue("fitnessGoal", option.value, { shouldValidate: true })}
                />
              ))}
            </div>
            <FieldError message={errors.fitnessGoal?.message} />
          </fieldset>
        ) : null}

        {step === 1 ? (
          <fieldset>
            <legend className="sr-only">Current experience</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {experienceOptions.map((option) => (
                <OptionButton
                  key={option.value}
                  {...option}
                  name="experienceLevel"
                  checked={experienceLevel === option.value}
                  onChange={() => setValue("experienceLevel", option.value, { shouldValidate: true })}
                />
              ))}
            </div>
            <FieldError message={errors.experienceLevel?.message} />
          </fieldset>
        ) : null}

        {step === 2 ? (
          <fieldset>
            <legend className="sr-only">Available time per workout</legend>
            <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5 sm:p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Workout length</p>
                  <p className="mt-2 text-sm font-bold leading-6 text-[var(--muted)]">Pick what feels realistic on a normal day. You can change this later.</p>
                </div>
                <output
                  htmlFor="minutesPerSession"
                  className="inline-flex min-h-14 min-w-32 items-center justify-center rounded-2xl bg-[var(--surface)] px-5 text-3xl font-black text-[var(--ink)] shadow-sm transition-transform duration-200"
                >
                  {minutesPerSession} min
                </output>
              </div>
              <div className="mt-7">
                <input
                  id="minutesPerSession"
                  aria-label="Minutes available per workout"
                  type="range"
                  min="5"
                  max="60"
                  step="5"
                  value={minutesPerSession}
                  onChange={(event) => setValue("minutesPerSession", Number(event.target.value), { shouldValidate: true })}
                  className="time-slider h-3 w-full cursor-pointer appearance-none rounded-full bg-[var(--border)] accent-[var(--lime)]"
                  style={{ ["--slider-progress" as string]: `${((minutesPerSession - 5) / 55) * 100}%` }}
                />
                <div className="mt-3 flex justify-between text-xs font-black text-[var(--muted)]">
                  <span>5 min</span>
                  <span>1 hr</span>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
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
            <FieldError message={errors.minutesPerSession?.message} />
          </fieldset>
        ) : null}

        {step === 3 ? (
          <fieldset>
            <legend className="sr-only">Available home equipment</legend>
            <p className="mb-4 max-w-2xl text-sm font-bold leading-6 text-[var(--muted)]">
              Choose what you already have at home. Everything is optional, and WTG still works without equipment.
            </p>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {equipmentOptions.map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "block cursor-pointer rounded-3xl border p-5 transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
                    equipment.includes(option.value) ? "border-[var(--lime)] bg-[var(--soft-lime)]" : "border-[var(--border)] bg-white"
                  )}
                >
                  <input className="sr-only" type="checkbox" checked={equipment.includes(option.value)} onChange={() => toggleEquipment(option.value)} />
                  <span className="text-lg font-black">{option.label}</span>
                  {option.description ? <span className="mt-2 block text-sm font-bold leading-5 text-[var(--muted)]">{option.description}</span> : null}
                </label>
              ))}
            </div>
            <FieldError message={errors.equipment?.message} />
          </fieldset>
        ) : null}

        {step === 4 ? (
          <div className="space-y-6">
            <fieldset>
              <legend className="sr-only">Days per week</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {dayOptions.map((option) => (
                  <OptionButton
                    key={option.value}
                    {...option}
                    name="daysPerWeek"
                    checked={daysPerWeek === option.value}
                    onChange={() => setValue("daysPerWeek", option.value, { shouldValidate: true })}
                  />
                ))}
              </div>
              <FieldError message={errors.daysPerWeek?.message} />
            </fieldset>
            <fieldset>
              <legend className="text-sm font-black text-[var(--ink)]">Preferred weekdays</legend>
              <p className="mt-2 text-sm font-bold text-[var(--muted)]">Choose exactly {daysPerWeek} days. You can change this later.</p>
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
              <FieldError message={errors.weeklySchedule?.message} />
            </fieldset>
          </div>
        ) : null}
      </div>
      <div className="mt-8">
        <FormStatus message={state.message} ok={state.ok} />
      </div>
      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <button
          type="button"
          disabled={step === 0 || isSubmitting}
          onClick={() => setStep((current) => Math.max(current - 1, 0))}
          className="inline-flex min-h-12 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Back
        </button>
        {step < maxStep ? (
          <button
            type="button"
            onClick={goNext}
            disabled={isSubmitting}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Continue
          </button>
        ) : (
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Start my plan"}
          </button>
        )}
      </div>
    </form>
  );
}
