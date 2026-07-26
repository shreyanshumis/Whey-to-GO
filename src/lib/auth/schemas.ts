import { z } from "zod";

export const emailSchema = z.string().trim().email("Enter a valid email address.").max(254);
export const passwordSchema = z.string().min(8, "Use at least 8 characters.").max(72, "Use 72 characters or fewer.");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.")
});

export const signUpSchema = z.object({
  analyticsConsent: z.boolean(),
  email: emailSchema,
  password: passwordSchema
});

export const onboardingEquipmentSchema = z.enum([
  "none",
  "resistance_band",
  "dumbbells",
  "yoga_mat",
  "jump_rope",
  "kettlebell",
  "pull_up_bar",
  "foam_roller",
  "step_platform",
  "ankle_weights",
  "core_sliders",
  "sturdy_chair",
  "towel"
]);

export const forgotPasswordSchema = z.object({
  email: emailSchema
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your password.")
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords must match.",
    path: ["confirmPassword"]
  });

export const onboardingSchema = z
  .object({
    fitnessGoal: z.enum(["build_consistency", "get_stronger", "improve_energy", "lose_weight"], {
      message: "Choose your main goal."
    }),
    experienceLevel: z.enum(["complete_beginner", "some_experience"], {
      message: "Choose your experience level."
    }),
    minutesPerSession: z.number().int().min(5, "Choose at least 5 minutes.").max(60, "Choose 60 minutes or less."),
    equipment: z.array(onboardingEquipmentSchema).min(1, "Choose at least one equipment option."),
    daysPerWeek: z.union([z.literal(3), z.literal(4), z.literal(5)]),
    weeklySchedule: z.array(z.number().int().min(0).max(6))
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

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type OnboardingInput = z.infer<typeof onboardingSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
