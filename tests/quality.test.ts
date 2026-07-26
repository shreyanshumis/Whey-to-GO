import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { reminderSettingsSchema } from "@/lib/app/schemas";
import { onboardingSchema } from "@/lib/auth/schemas";
import { exerciseAnimationKeys } from "@/lib/exercise/animation-keys";
import { getCurrentStreak, getDistinctCompletedDates, getLongestStreak } from "@/lib/progress/calculations";
import { isStoredWorkoutDraft } from "@/lib/workout/draft";
import { getLowEnergyTotalSeconds, lowEnergyExerciseTemplates } from "@/lib/workout/low-energy";
import { getElapsedWorkoutSeconds, getRestSeconds } from "@/lib/workout/timer";

describe("seeded exercise animations", () => {
  it("maps every seeded animation_key to a supported SVG animation", () => {
    const supportedKeys = new Set<string>(exerciseAnimationKeys);
    const seed = readFileSync("supabase/seed.sql", "utf8");
    const seedExerciseBlock = seed.slice(seed.indexOf("values"), seed.indexOf("on conflict (slug)"));
    const animationKeyPattern = /\('([^']+)',\s*'[^']+',\s*'[^']+',\s*array\[[^\n]+?,\s*\d+,\s*'[^']+',\s*'([^']+)'/g;
    const unknown: string[] = [];
    let match = animationKeyPattern.exec(seedExerciseBlock);

    while (match) {
      const [, slug, animationKey] = match;

      if (!supportedKeys.has(animationKey)) {
        unknown.push(`${slug}: ${animationKey}`);
      }

      match = animationKeyPattern.exec(seedExerciseBlock);
    }

    expect(unknown).toEqual([]);
  });
});

describe("workout timers", () => {
  it("calculates elapsed workout time from timestamps after a simulated delay", () => {
    expect(
      getElapsedWorkoutSeconds(
        {
          pausedAtMs: null,
          startedAtMs: 1_000,
          status: "running",
          totalPausedMs: 5_000
        },
        21_000
      )
    ).toBe(15);
  });

  it("freezes elapsed time while paused", () => {
    expect(
      getElapsedWorkoutSeconds(
        {
          pausedAtMs: 11_000,
          startedAtMs: 1_000,
          status: "paused",
          totalPausedMs: 0
        },
        21_000
      )
    ).toBe(10);
  });

  it("calculates rest timer seconds", () => {
    expect(getRestSeconds(31_000, 20_500)).toBe(11);
    expect(getRestSeconds(31_000, 32_000)).toBe(0);
  });
});

describe("workout drafts", () => {
  it("accepts a restorable draft for the same session after refresh", () => {
    expect(
      isStoredWorkoutDraft(
        {
          currentIndex: 1,
          exercises: [{ sessionExerciseId: "exercise-1" }],
          pausedAtMs: null,
          restUntilMs: 10_000,
          sessionId: "session-1",
          startedAtMs: 1_000,
          status: "running",
          totalPausedMs: 0
        },
        "session-1"
      )
    ).toBe(true);
  });

  it("rejects a draft from a different session", () => {
    expect(
      isStoredWorkoutDraft(
        {
          currentIndex: 0,
          exercises: [],
          pausedAtMs: null,
          restUntilMs: null,
          sessionId: "other-session",
          startedAtMs: 1_000,
          status: "running",
          totalPausedMs: 0
        },
        "session-1"
      )
    ).toBe(false);
  });
});

describe("low-energy mode", () => {
  it("uses gentle seeded exercises and totals seven minutes", () => {
    expect(lowEnergyExerciseTemplates.map((exercise) => exercise.slug)).toEqual([
      "marching-in-place",
      "cat-cow",
      "childs-pose",
      "shoulder-circles",
      "bird-dog",
      "hamstring-stretch"
    ]);
    expect(getLowEnergyTotalSeconds()).toBe(420);
  });
});

describe("progress calculations", () => {
  it("counts one activity date per local day for streaks", () => {
    const activeDates = getDistinctCompletedDates([
      { completed_local_date: "2026-06-24" },
      { completed_local_date: "2026-06-24" },
      { completed_local_date: "2026-06-25" },
      { completed_local_date: "2026-06-26" }
    ]);

    expect(activeDates).toEqual(["2026-06-24", "2026-06-25", "2026-06-26"]);
    expect(getCurrentStreak(activeDates, "2026-06-26")).toBe(3);
    expect(getLongestStreak(activeDates)).toBe(3);
  });
});

describe("reminder settings validation", () => {
  it("validates weekday, time, and timezone fields", () => {
    expect(
      reminderSettingsSchema.safeParse({
        emailOptIn: true,
        enabled: true,
        reminderDays: [1, 3, 5],
        reminderTime: "08:30",
        timezone: "Asia/Calcutta"
      }).success
    ).toBe(true);

    expect(
      reminderSettingsSchema.safeParse({
        emailOptIn: true,
        enabled: true,
        reminderDays: [8],
        reminderTime: "99:99",
        timezone: ""
      }).success
    ).toBe(false);
  });
});

describe("onboarding validation", () => {
  it("requires exactly the selected number of weekdays", () => {
    expect(
      onboardingSchema.safeParse({
        daysPerWeek: 3,
        equipment: ["none"],
        experienceLevel: "complete_beginner",
        fitnessGoal: "build_consistency",
        minutesPerSession: 45,
        weeklySchedule: [1, 3, 5]
      }).success
    ).toBe(true);

    expect(
      onboardingSchema.safeParse({
        daysPerWeek: 3,
        equipment: ["none"],
        experienceLevel: "complete_beginner",
        fitnessGoal: "build_consistency",
        minutesPerSession: 20,
        weeklySchedule: [1]
      }).success
    ).toBe(false);
  });
});
