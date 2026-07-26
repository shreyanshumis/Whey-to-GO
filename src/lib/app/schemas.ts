import { z } from "zod";
import { isSupportedTimezone } from "@/lib/timezones";

export const profileGoalSchema = z.enum(["start_moving", "build_strength", "more_energy", "fat_loss_support"]);
export const equipmentSchema = z.enum([
  "none",
  "resistance band",
  "dumbbells",
  "yoga mat",
  "jump rope",
  "kettlebell",
  "pull-up bar",
  "foam roller",
  "step platform",
  "ankle weights",
  "core sliders",
  "sturdy chair",
  "towel"
]);

export const switchProgramSchema = z.object({
  programId: z.string().uuid("Choose a valid program.")
});

export const accountDeletionSchema = z.object({
  confirmation: z.string().trim()
}).superRefine((value, context) => {
  if (value.confirmation !== "DELETE MY ACCOUNT") {
    context.addIssue({
      code: "custom",
      message: "Type DELETE MY ACCOUNT to confirm permanent deletion.",
      path: ["confirmation"]
    });
  }
});

export const reminderSettingsSchema = z
  .object({
    emailOptIn: z.boolean(),
    enabled: z.boolean(),
    reminderDays: z.array(z.number().int().min(0).max(6)).max(7, "Choose up to seven days."),
    reminderTime: z
      .string()
      .regex(/^\d{2}:\d{2}$/, "Use HH:MM time.")
      .refine((value) => {
        const [hour = "", minute = ""] = value.split(":");
        const hourNumber = Number(hour);
        const minuteNumber = Number(minute);

        return Number.isInteger(hourNumber) && Number.isInteger(minuteNumber) && hourNumber >= 0 && hourNumber <= 23 && minuteNumber >= 0 && minuteNumber <= 59;
      }, "Choose a valid local time."),
    timezone: z.string().trim().refine(isSupportedTimezone, "Choose a supported timezone.")
  })
  .superRefine((value, context) => {
    const uniqueDays = new Set(value.reminderDays);

    if (uniqueDays.size !== value.reminderDays.length) {
      context.addIssue({
        code: "custom",
        message: "Choose each weekday only once.",
        path: ["reminderDays"]
      });
    }

    if (value.enabled && value.reminderDays.length === 0) {
      context.addIssue({
        code: "custom",
        message: "Choose at least one reminder day.",
        path: ["reminderDays"]
      });
    }

    if (value.enabled && !value.emailOptIn) {
      context.addIssue({
        code: "custom",
        message: "Turn on email reminders to enable reminders.",
        path: ["emailOptIn"]
      });
    }
  });

export const settingsSchema = z
  .object({
    analyticsConsent: z.boolean(),
    displayName: z.string().trim().max(80, "Use 80 characters or fewer.").optional(),
    fitnessGoal: profileGoalSchema,
    minutesPerSession: z.number().int().min(5, "Choose at least 5 minutes.").max(60, "Choose 60 minutes or less."),
    equipment: z.array(equipmentSchema).min(1, "Choose at least one equipment option."),
    daysPerWeek: z.union([z.literal(3), z.literal(4), z.literal(5)]),
    weeklySchedule: z.array(z.number().int().min(0).max(6)),
    timezone: z.string().trim().refine(isSupportedTimezone, "Choose a supported timezone.")
  })
  .superRefine((value, context) => {
    const uniqueDays = new Set(value.weeklySchedule);

    if (uniqueDays.size !== value.weeklySchedule.length) {
      context.addIssue({
        code: "custom",
        message: "Choose each weekday only once.",
        path: ["weeklySchedule"]
      });
    }

    if (value.weeklySchedule.length !== value.daysPerWeek) {
      context.addIssue({
        code: "custom",
        message: `Choose exactly ${value.daysPerWeek} workout days.`,
        path: ["weeklySchedule"]
      });
    }
  });

export type SettingsInput = z.infer<typeof settingsSchema>;
export type AccountDeletionInput = z.infer<typeof accountDeletionSchema>;
export type ReminderSettingsInput = z.infer<typeof reminderSettingsSchema>;
export type SwitchProgramInput = z.infer<typeof switchProgramSchema>;
