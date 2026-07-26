"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { captureServerProductEvent } from "@/lib/analytics/server";
import { requireVerifiedUserId } from "@/lib/auth/session";
import {
  accountDeletionSchema,
  reminderSettingsSchema,
  settingsSchema,
  switchProgramSchema,
  type AccountDeletionInput,
  type ReminderSettingsInput,
  type SettingsInput,
  type SwitchProgramInput
} from "@/lib/app/schemas";
import { logServerError } from "@/lib/monitoring/server";
import { createSupabaseAdminClient, createSupabaseServerClient, isSupabaseAdminConfigured, isSupabaseConfigured } from "@/lib/supabase/server";

export type AppActionState = {
  message: string;
  ok: boolean;
};

const setupMessage = "Supabase is not configured yet. Add the required environment variables and restart the server.";

function firstZodError(error: { issues: Array<{ message: string }> }): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

function normalizeEquipment(equipment: SettingsInput["equipment"]): string[] {
  if (equipment.includes("none")) {
    return [];
  }

  return equipment.filter((item) => item !== "none");
}

export async function updateSettingsAction(input: SettingsInput): Promise<AppActionState> {
  const parsed = settingsSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error) };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: setupMessage };
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update({
    analytics_consent: parsed.data.analyticsConsent,
    display_name: parsed.data.displayName?.trim() || null,
    fitness_goal: parsed.data.fitnessGoal,
    minutes_per_session: parsed.data.minutesPerSession,
    days_per_week: parsed.data.daysPerWeek,
    equipment: normalizeEquipment(parsed.data.equipment),
    weekly_schedule: parsed.data.weeklySchedule,
    timezone: parsed.data.timezone
  }).eq("id", userId);

  if (error) {
    logServerError(error, { action: "update_settings", reason: "profile_update_failed", route: "/app/settings" });
    return { ok: false, message: "We could not save your settings. Please try again." };
  }

  revalidatePath("/app");
  revalidatePath("/app/settings");

  return { ok: true, message: "Settings saved." };
}

export async function updateReminderSettingsAction(input: ReminderSettingsInput): Promise<AppActionState> {
  const parsed = reminderSettingsSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error) };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: setupMessage };
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("reminder_preferences").upsert(
    {
      email_opt_in: parsed.data.emailOptIn,
      enabled: parsed.data.enabled,
      reminder_days: parsed.data.reminderDays,
      reminder_time: parsed.data.reminderTime,
      timezone: parsed.data.timezone,
      user_id: userId
    },
    { onConflict: "user_id" }
  );

  if (error) {
    logServerError(error, { action: "update_reminders", reason: "reminder_upsert_failed", route: "/app/settings/reminders" });
    return { ok: false, message: "We could not save reminder settings. Please try again." };
  }

  const { data: profile } = await supabase.from("profiles").select("analytics_consent").eq("id", userId).maybeSingle();
  await captureServerProductEvent({
    consent: Boolean(profile?.analytics_consent),
    distinctId: userId,
    event: parsed.data.enabled ? "reminder_enabled" : "reminder_disabled",
    properties: { status: parsed.data.enabled ? "enabled" : "disabled", source: "settings" }
  });

  revalidatePath("/app/settings");
  revalidatePath("/app/settings/reminders");

  return { ok: true, message: "Reminder settings saved." };
}

export async function switchProgramAction(input: SwitchProgramInput): Promise<AppActionState> {
  const parsed = switchProgramSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error) };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: setupMessage };
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: program, error: programError } = await supabase.from("programs").select("id, days_per_week").eq("id", parsed.data.programId).eq("is_active", true).maybeSingle();

  if (programError || !program) {
    if (programError) {
      logServerError(programError, { action: "switch_program", reason: "program_lookup_failed", route: "/app/plans" });
    }
    return { ok: false, message: "That plan is not available right now." };
  }

  const { data: currentActive } = await supabase
    .from("user_programs")
    .select("id, program_id, scheduled_weekdays")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (currentActive?.program_id === program.id) {
    return { ok: true, message: "This is already your active plan." };
  }

  const { error: archiveError } = await supabase.from("user_programs").update({ status: "archived" }).eq("user_id", userId).eq("status", "active");

  if (archiveError) {
    logServerError(archiveError, { action: "switch_program", reason: "archive_active_program_failed", route: "/app/plans" });
    return { ok: false, message: "We could not safely pause your current plan. Please try again." };
  }

  const scheduledWeekdays = currentActive?.scheduled_weekdays.length ? currentActive.scheduled_weekdays : [1, 3, 5].slice(0, program.days_per_week);
  const { error: insertError } = await supabase.from("user_programs").insert({
    user_id: userId,
    program_id: program.id,
    scheduled_weekdays: scheduledWeekdays,
    status: "active",
    current_week: 1
  });

  if (insertError) {
    logServerError(insertError, { action: "switch_program", reason: "insert_user_program_failed", route: "/app/plans" });
    if (currentActive) {
      await supabase.from("user_programs").update({ status: "active" }).eq("id", currentActive.id).eq("user_id", userId);
    }

    return { ok: false, message: "We could not start the new plan. Your workout history was preserved." };
  }

  revalidatePath("/app");
  revalidatePath("/app/plans");

  const { data: profile } = await supabase.from("profiles").select("analytics_consent").eq("id", userId).maybeSingle();
  await captureServerProductEvent({
    consent: Boolean(profile?.analytics_consent),
    distinctId: userId,
    event: "plan_selected"
  });

  redirect("/app");
}

export async function deleteAccountAction(input: AccountDeletionInput): Promise<AppActionState> {
  const parsed = accountDeletionSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error) };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: setupMessage };
  }

  if (!isSupabaseAdminConfigured()) {
    return { ok: false, message: "Account deletion needs server admin configuration before it can run." };
  }

  const userId = await requireVerifiedUserId();
  const admin = createSupabaseAdminClient();
  const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId);

  if (deleteUserError) {
    logServerError(deleteUserError, { action: "delete_account", reason: "auth_delete_failed", route: "/app/settings/data" });
    return { ok: false, message: "We could not delete the account. Please try again or contact support." };
  }

  const cleanupResults = await Promise.all([
    admin.from("profiles").delete().eq("id", userId),
    admin.from("reminder_preferences").delete().eq("user_id", userId),
    admin.from("workout_sessions").delete().eq("user_id", userId),
    admin.from("user_programs").delete().eq("user_id", userId)
  ]);
  const cleanupError = cleanupResults.find((result) => result.error)?.error;

  if (cleanupError) {
    logServerError(cleanupError, { action: "delete_account", reason: "post_auth_cleanup_failed", route: "/app/settings/data" });
  }

  redirect("/sign-in?message=account-deleted");
}
