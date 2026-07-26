"use server";

import { redirect } from "next/navigation";
import { captureServerProductEvent } from "@/lib/analytics/server";
import {
  forgotPasswordSchema,
  onboardingSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
  type ForgotPasswordInput,
  type OnboardingInput,
  type ResetPasswordInput,
  type SignInInput,
  type SignUpInput
} from "@/lib/auth/schemas";
import { getSiteUrl } from "@/lib/auth/setup";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { logServerError } from "@/lib/monitoring/server";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type ActionState = {
  details?: string[];
  message: string;
  ok: boolean;
  title?: string;
};

const setupMessage = "Supabase is not configured yet. Add the required environment variables and restart the server.";

function setupState(): ActionState {
  return { ok: false, message: setupMessage };
}

function validationState(message: string): ActionState {
  return { ok: false, message };
}

function firstZodError(error: { issues: Array<{ message: string }> }): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

export async function signInAction(input: SignInInput): Promise<ActionState> {
  const parsed = signInSchema.safeParse(input);

  if (!parsed.success) {
    return validationState(firstZodError(parsed.error));
  }

  if (!isSupabaseConfigured()) {
    return setupState();
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password
  });

  if (error) {
    return { ok: false, message: "Email or password is incorrect." };
  }

  redirect("/app");
}

export async function signInWithGoogleAction(): Promise<void> {
  if (!isSupabaseConfigured()) {
    redirect("/sign-in?setup=required");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${getSiteUrl()}/auth/callback?next=/app`
    }
  });

  if (error || !data.url) {
    if (error) {
      console.warn("[WTG auth] Google sign-in could not start.", {
        code: error.code,
        status: error.status
      });
    }

    redirect("/sign-in?oauth=unavailable");
  }

  redirect(data.url);
}

export async function signUpAction(input: SignUpInput): Promise<ActionState> {
  const parsed = signUpSchema.safeParse(input);

  if (!parsed.success) {
    return validationState(firstZodError(parsed.error));
  }

  if (!isSupabaseConfigured()) {
    return setupState();
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        analytics_consent: parsed.data.analyticsConsent
      },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/app`
    }
  });

  if (error) {
    console.warn("[WTG auth] Supabase sign-up did not complete.", {
      code: error.code,
      message: error.message,
      status: error.status
    });

    return {
      details: [
        "If you already created an account with this email, use Sign in.",
        "If you are not sure about the password, use Forgot password.",
        "If this is your first time here, wait a moment and try creating the account again."
      ],
      ok: false,
      message: "We could not create the account just now. Your workout plan has not started yet.",
      title: "Account setup did not finish"
    };
  }

  if (data.session) {
    if (data.user?.id) {
      await captureServerProductEvent({
        consent: parsed.data.analyticsConsent,
        distinctId: data.user.id,
        event: "sign_up_completed"
      });
    }

    redirect("/app");
  }

  if (data.user?.id) {
    await captureServerProductEvent({
      consent: parsed.data.analyticsConsent,
      distinctId: data.user.id,
      event: "sign_up_completed"
    });
  }

  redirect("/sign-in?message=check-email");
}

export async function forgotPasswordAction(input: ForgotPasswordInput): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return validationState(firstZodError(parsed.error));
  }

  if (!isSupabaseConfigured()) {
    return setupState();
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`
  });

  return {
    ok: true,
    message: "If an account exists for that address, password reset instructions will be sent."
  };
}

export async function resetPasswordAction(input: ResetPasswordInput): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return validationState(firstZodError(parsed.error));
  }

  if (!isSupabaseConfigured()) {
    return setupState();
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { ok: false, message: "We could not update your password. Open the reset link again and retry." };
  }

  redirect("/app");
}

function mapProfileGoal(goal: OnboardingInput["fitnessGoal"]): string {
  const goals: Record<OnboardingInput["fitnessGoal"], string> = {
    build_consistency: "start_moving",
    get_stronger: "build_strength",
    improve_energy: "more_energy",
    lose_weight: "fat_loss_support"
  };

  return goals[goal];
}

function mapExperienceLevel(experienceLevel: OnboardingInput["experienceLevel"]): string {
  return experienceLevel === "complete_beginner" ? "new" : "beginner";
}

function normalizeEquipment(equipment: OnboardingInput["equipment"]): string[] {
  if (equipment.includes("none")) {
    return [];
  }

  const labels: Record<Exclude<OnboardingInput["equipment"][number], "none">, string> = {
    ankle_weights: "ankle weights",
    core_sliders: "core sliders",
    dumbbells: "dumbbells",
    foam_roller: "foam roller",
    jump_rope: "jump rope",
    kettlebell: "kettlebell",
    pull_up_bar: "pull-up bar",
    resistance_band: "resistance band",
    step_platform: "step platform",
    sturdy_chair: "sturdy chair",
    towel: "towel",
    yoga_mat: "yoga mat"
  };

  return equipment.filter((item): item is Exclude<OnboardingInput["equipment"][number], "none"> => item !== "none").map((item) => labels[item]);
}

function recommendProgramSlug(input: OnboardingInput): string {
  const hasEquipment = !input.equipment.includes("none");

  if (input.experienceLevel === "complete_beginner" && !hasEquipment) {
    return "start-moving-21-days";
  }

  if (input.fitnessGoal === "improve_energy") {
    return "mobility-reset";
  }

  if (input.fitnessGoal === "lose_weight") {
    return "no-jump-cardio";
  }

  return "start-moving-21-days";
}

export async function completeOnboardingAction(input: OnboardingInput): Promise<ActionState> {
  const parsed = onboardingSchema.safeParse(input);

  if (!parsed.success) {
    return validationState(firstZodError(parsed.error));
  }

  if (!isSupabaseConfigured()) {
    return setupState();
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const profileEquipment = normalizeEquipment(parsed.data.equipment);
  const programSlug = recommendProgramSlug(parsed.data);

  const { data: program, error: programError } = await supabase.from("programs").select("id").eq("slug", programSlug).eq("is_active", true).single();

  if (programError || !program) {
    if (programError) {
      logServerError(programError, { action: "complete_onboarding", reason: "program_lookup_failed", route: "/app/onboarding" });
    }
    return { ok: false, message: "Program setup is missing. Apply the Supabase seed data and try again." };
  }

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: userId,
      fitness_goal: mapProfileGoal(parsed.data.fitnessGoal),
      experience_level: mapExperienceLevel(parsed.data.experienceLevel),
      minutes_per_session: parsed.data.minutesPerSession,
      days_per_week: parsed.data.daysPerWeek,
      equipment: profileEquipment,
      weekly_schedule: parsed.data.weeklySchedule,
      onboarding_completed: true
    },
    { onConflict: "id" }
  );

  if (profileError) {
    logServerError(profileError, { action: "complete_onboarding", reason: "profile_upsert_failed", route: "/app/onboarding" });
    return { ok: false, message: "We could not save your profile. Please try again." };
  }

  const { error: userProgramError } = await supabase.from("user_programs").insert({
    user_id: userId,
    program_id: program.id,
    scheduled_weekdays: parsed.data.weeklySchedule,
    status: "active",
    current_week: 1
  });

  if (userProgramError) {
    logServerError(userProgramError, { action: "complete_onboarding", reason: "user_program_insert_failed", route: "/app/onboarding" });
    return { ok: false, message: "Your profile was saved, but the program could not be started. Please try again." };
  }

  const { data: profile } = await supabase.from("profiles").select("analytics_consent").eq("id", userId).maybeSingle();
  await captureServerProductEvent({
    consent: Boolean(profile?.analytics_consent),
    distinctId: userId,
    event: "onboarding_completed"
  });

  redirect("/app");
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  redirect("/sign-in");
}
