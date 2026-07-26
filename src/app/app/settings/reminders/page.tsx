import Link from "next/link";
import { redirect } from "next/navigation";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { ReminderSettingsForm } from "@/components/settings/reminder-settings-form";
import type { ReminderSettingsInput } from "@/lib/app/schemas";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ReminderSettingsPage() {
  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const [{ data: profile, error: profileError }, { data: preferences, error: preferencesError }] = await Promise.all([
    supabase.from("profiles").select("onboarding_completed, timezone, weekly_schedule").eq("id", userId).maybeSingle(),
    supabase.from("reminder_preferences").select("enabled, reminder_time, reminder_days, timezone, email_opt_in").eq("user_id", userId).maybeSingle()
  ]);

  if (profileError || preferencesError) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="Reminder settings could not load." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="Profile is not ready yet." message="Complete onboarding first so WTG can save reminder settings." />
      </main>
    );
  }

  if (!profile.onboarding_completed) {
    redirect("/app/onboarding");
  }

  const defaults: ReminderSettingsInput = {
    emailOptIn: preferences?.email_opt_in ?? false,
    enabled: preferences?.enabled ?? false,
    reminderDays: preferences?.reminder_days.length ? preferences.reminder_days : profile.weekly_schedule.length ? profile.weekly_schedule : [1, 3, 5],
    reminderTime: preferences?.reminder_time.slice(0, 5) ?? "08:00",
    timezone: preferences?.timezone ?? profile.timezone ?? "UTC"
  };

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/app/settings" className="text-sm font-black text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">
          Back to settings
        </Link>
        <p className="mt-6 text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Reminders</p>
        <h1 className="mt-3 text-4xl font-black">Choose gentle email nudges.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">Pick the local days and time that fit your routine. WTG skips the reminder if you already completed activity that day.</p>
        <div className="mt-8">
          <ReminderSettingsForm defaults={defaults} />
        </div>
      </div>
    </main>
  );
}
