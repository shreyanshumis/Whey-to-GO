import Link from "next/link";
import { redirect } from "next/navigation";
import { signOutAction } from "@/app/auth-actions";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { SettingsForm } from "@/components/settings/settings-form";
import type { SettingsInput } from "@/lib/app/schemas";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function profileEquipmentToSettings(equipment: string[]): SettingsInput["equipment"] {
  if (equipment.length === 0) {
    return ["none"];
  }

  const allowed = new Set<SettingsInput["equipment"][number]>([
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
  const filtered = equipment.filter((item): item is SettingsInput["equipment"][number] => allowed.has(item as SettingsInput["equipment"][number]));

  return filtered.length > 0 ? filtered : ["none"];
}

export default async function SettingsPage() {
  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("analytics_consent, display_name, onboarding_completed, fitness_goal, minutes_per_session, equipment, days_per_week, weekly_schedule, timezone")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="Settings could not load." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="Profile is not ready yet." message="Complete onboarding first so WTG has a profile to edit." />
      </main>
    );
  }

  if (!profile.onboarding_completed) {
    redirect("/app/onboarding");
  }

  const defaults: SettingsInput = {
    analyticsConsent: profile.analytics_consent,
    displayName: profile.display_name ?? "",
    fitnessGoal:
      profile.fitness_goal === "build_strength" || profile.fitness_goal === "more_energy" || profile.fitness_goal === "fat_loss_support" ? profile.fitness_goal : "start_moving",
    minutesPerSession: profile.minutes_per_session && profile.minutes_per_session >= 5 && profile.minutes_per_session <= 60 ? profile.minutes_per_session : 20,
    equipment: profileEquipmentToSettings(profile.equipment),
    daysPerWeek: profile.days_per_week === 4 || profile.days_per_week === 5 ? profile.days_per_week : 3,
    weeklySchedule: profile.weekly_schedule.length > 0 ? profile.weekly_schedule : [1, 3, 5],
    timezone: profile.timezone || "UTC"
  };

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Settings</p>
        <h1 className="mt-3 text-4xl font-black">Tune your plan.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">These choices shape workout length, weekly schedule, and recommendations.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
          <SettingsForm defaults={defaults} />
          <aside className="space-y-4">
            <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-xl font-black">Account</h2>
              <form action={signOutAction} className="mt-4">
                <button
                  type="submit"
                  className="danger-action inline-flex min-h-11 w-full items-center justify-center rounded-full border px-5 text-sm font-black transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--danger)]"
                >
                  Sign out
                </button>
              </form>
            </section>
            <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-xl font-black">Email reminders</h2>
              <p className="mt-2 text-sm font-bold leading-6 text-[var(--muted)]">Choose reminder days, local time, and email opt-in.</p>
              <Link
                href="/app/settings/reminders"
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
              >
                Manage reminders
              </Link>
            </section>
            <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="text-xl font-black">Data controls</h2>
              <p className="mt-2 text-sm font-bold leading-6 text-[var(--muted)]">Export your data or request permanent account deletion.</p>
              <Link
                href="/app/settings/data"
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
              >
                Manage data
              </Link>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
