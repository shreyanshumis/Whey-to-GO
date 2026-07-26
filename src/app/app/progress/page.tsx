import Link from "next/link";
import { redirect } from "next/navigation";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { captureServerProductEvent } from "@/lib/analytics/server";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { normalizeLabel } from "@/lib/exercise/exercise-library";
import { addDays, getCurrentStreak, getDistinctCompletedDates, getLongestStreak, parseDateInput, startOfWeek } from "@/lib/progress/calculations";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type CompletedSession = {
  completed_local_date: string | null;
  id: string;
  program_day_id: string | null;
  session_type: string;
  total_seconds: number;
};

type RecentSession = CompletedSession & {
  completed_at: string | null;
};

type WeekBucket = {
  activeDays: number;
  end: string;
  label: string;
  sessions: number;
  start: string;
};

type RecentCompletionPoint = {
  date: string;
  label: string;
  minutes: number;
  type: string;
};

const chartWeeks = 8;

function getDatePartsInTimeZone(timeZone: string): { day: number; month: number; year: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric"
  }).formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === "year")?.value ?? "1970");
  const month = Number(parts.find((part) => part.type === "month")?.value ?? "1");
  const day = Number(parts.find((part) => part.type === "day")?.value ?? "1");

  return { day, month, year };
}

function toDateInputFromParts(parts: { day: number; month: number; year: number }): string {
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function formatShortDate(dateInput: string): string {
  const date = parseDateInput(dateInput);
  return new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" }).format(date);
}

function buildWeekBuckets(sessions: CompletedSession[], todayInput: string): WeekBucket[] {
  const currentWeekStart = startOfWeek(todayInput);
  const buckets: WeekBucket[] = [];

  for (let index = chartWeeks - 1; index >= 0; index -= 1) {
    const start = addDays(currentWeekStart, index * -7);
    const end = addDays(start, 6);
    const dates = new Set<string>();
    const sessionsInWeek = sessions.filter((session) => {
      if (!session.completed_local_date) {
        return false;
      }

      const inWeek = session.completed_local_date >= start && session.completed_local_date <= end;

      if (inWeek) {
        dates.add(session.completed_local_date);
      }

      return inWeek;
    });

    buckets.push({
      activeDays: dates.size,
      end,
      label: `${formatShortDate(start)}-${formatShortDate(end)}`,
      sessions: sessionsInWeek.length,
      start
    });
  }

  return buckets;
}

function getMostFrequentCategory(categories: string[]): string {
  const counts = new Map<string, number>();

  for (const category of categories) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }

  const sorted = Array.from(counts.entries()).sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]));
  return sorted[0]?.[0] ?? "Not enough data yet";
}

function formatMinutes(totalSeconds: number): number {
  return Math.round(totalSeconds / 60);
}

function completionTypeLabel(sessionType: string): string {
  return sessionType === "low_energy" ? "Low-energy" : "Workout";
}

function MetricCard({ label, value, note }: { label: string; note?: string; value: string }) {
  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <p className="text-sm font-black text-[var(--muted)]">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
      {note ? <p className="mt-2 text-sm font-bold leading-6 text-[var(--muted)]">{note}</p> : null}
    </section>
  );
}

function WeeklyActivityChart({ buckets, plannedDays }: { buckets: WeekBucket[]; plannedDays: number }) {
  const maxValue = Math.max(plannedDays, ...buckets.map((bucket) => bucket.activeDays), 1);
  const summary = buckets.map((bucket) => `${bucket.label}: ${bucket.activeDays} active day${bucket.activeDays === 1 ? "" : "s"}`).join("; ");

  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-black">Weekly activity</h2>
          <p className="mt-2 text-sm font-bold text-[var(--muted)]">Active local calendar days per week.</p>
        </div>
        <p className="text-sm font-black text-[var(--muted)]">Goal: {plannedDays}/week</p>
      </div>
      <p className="sr-only">{summary}</p>
      <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-8" role="img" aria-label={`Weekly activity chart. ${summary}`}>
        {buckets.map((bucket) => {
          const percent = Math.max(10, Math.round((bucket.activeDays / maxValue) * 100));

          return (
            <div key={bucket.start} className="flex min-h-44 flex-col justify-end gap-2">
              <div className="flex flex-1 items-end rounded-2xl border border-[var(--border)] bg-[var(--soft-lime)] p-1">
                <div className="w-full rounded-xl bg-[var(--lime)] text-center text-xs font-black text-[var(--dark-button)]" style={{ height: `${percent}%` }}>
                  <span className="sr-only">{bucket.activeDays} active days</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-black">{bucket.activeDays}</p>
                <p className="text-[0.7rem] font-bold leading-4 text-[var(--muted)]">{bucket.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function RecentCompletionsChart({ points }: { points: RecentCompletionPoint[] }) {
  const maxMinutes = Math.max(...points.map((point) => point.minutes), 1);
  const summary = points.map((point) => `${point.label}: ${point.minutes} minutes, ${point.type}`).join("; ");

  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <h2 className="text-2xl font-black">Recent completions</h2>
      <p className="mt-2 text-sm font-bold text-[var(--muted)]">Minutes moved in your latest completed sessions.</p>
      <p className="sr-only">{summary}</p>
      <div className="mt-6 grid gap-3" role="img" aria-label={`Recent completions chart. ${summary}`}>
        {points.map((point) => {
          const width = Math.max(12, Math.round((point.minutes / maxMinutes) * 100));

          return (
            <div key={`${point.date}-${point.label}`} className="grid gap-2 sm:grid-cols-[8rem_1fr_5rem] sm:items-center">
              <div>
                <p className="text-sm font-black">{point.label}</p>
                <p className="text-xs font-bold text-[var(--muted)]">{point.type}</p>
              </div>
              <div className="rounded-full border border-[var(--border)] bg-[var(--soft-lime)] p-1">
                <div className="rounded-full bg-[var(--lime)] px-2 py-1 text-xs font-black text-[var(--dark-button)]" style={{ width: `${width}%` }}>
                  {point.minutes} min
                </div>
              </div>
              <p className="text-sm font-black text-[var(--muted)]">{point.minutes} min</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default async function ProgressPage() {
  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("analytics_consent, onboarding_completed, days_per_week, timezone")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load progress." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  if (!profile?.onboarding_completed) {
    redirect("/app/onboarding");
  }

  await captureServerProductEvent({
    consent: profile.analytics_consent,
    distinctId: userId,
    event: "progress_viewed"
  });

  const [{ data: sessions }, { data: activeProgram }] = await Promise.all([
    supabase
      .from("workout_sessions")
      .select("id, session_type, total_seconds, completed_local_date, program_day_id")
      .eq("user_id", userId)
      .eq("status", "completed")
      .not("completed_local_date", "is", null)
      .order("completed_local_date", { ascending: false })
      .limit(1000),
    supabase
      .from("user_programs")
      .select("scheduled_weekdays")
      .eq("user_id", userId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
  ]);
  const completedSessions: CompletedSession[] = sessions ?? [];

  if (completedSessions.length === 0) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <EmptyState title="No workouts completed yet." message="Start with one beginner session. Your progress page will fill in after the first completed workout or low-energy reset." />
          <Link
            href="/app"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          >
            Go to today
          </Link>
        </div>
      </main>
    );
  }

  const todayInput = toDateInputFromParts(getDatePartsInTimeZone(profile.timezone));
  const activeDates = getDistinctCompletedDates(completedSessions).sort();
  const currentStreak = getCurrentStreak(activeDates, todayInput);
  const longestStreak = getLongestStreak(activeDates);
  const totalMinutes = completedSessions.reduce((total, session) => total + formatMinutes(session.total_seconds), 0);
  const lowEnergyCount = completedSessions.filter((session) => session.session_type === "low_energy").length;
  const plannedDays = Math.max(1, profile.days_per_week ?? activeProgram?.scheduled_weekdays.length ?? 3);
  const currentWeekStart = startOfWeek(todayInput);
  const currentWeekEnd = addDays(currentWeekStart, 6);
  const currentWeekActiveDays = activeDates.filter((date) => date >= currentWeekStart && date <= currentWeekEnd).length;
  const weeklyCompletionRate = Math.min(100, Math.round((currentWeekActiveDays / plannedDays) * 100));
  const weeklyBuckets = buildWeekBuckets(completedSessions, todayInput);
  const activeWeekCount = weeklyBuckets.filter((bucket) => bucket.activeDays > 0).length;
  const returningAfterMissedWeek = currentWeekActiveDays === 0 && activeDates.length > 0 && activeDates[activeDates.length - 1] < currentWeekStart;
  const recentSessions: RecentSession[] = completedSessions.slice(0, 8).map((session) => ({ ...session, completed_at: null }));
  const recentPoints = recentSessions
    .slice()
    .reverse()
    .map(
      (session): RecentCompletionPoint => ({
        date: session.completed_local_date ?? "",
        label: session.completed_local_date ? formatShortDate(session.completed_local_date) : "Recent",
        minutes: Math.max(1, formatMinutes(session.total_seconds)),
        type: completionTypeLabel(session.session_type)
      })
    );
  const completedSessionIds = completedSessions.map((session) => session.id);
  const { data: sessionExercises } =
    completedSessionIds.length > 0
      ? await supabase.from("workout_session_exercises").select("exercise_id, skipped").in("workout_session_id", completedSessionIds).eq("skipped", false)
      : { data: [] };
  const exerciseIds = Array.from(new Set((sessionExercises ?? []).map((exercise) => exercise.exercise_id)));
  const { data: exercises } = exerciseIds.length > 0 ? await supabase.from("exercises").select("id, category").in("id", exerciseIds) : { data: [] };
  const categoryByExerciseId = new Map((exercises ?? []).map((exercise) => [exercise.id, exercise.category]));
  const completedCategories = (sessionExercises ?? [])
    .map((exercise) => categoryByExerciseId.get(exercise.exercise_id))
    .filter((category): category is string => Boolean(category));
  const mostFrequentCategory = getMostFrequentCategory(completedCategories);

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Progress</p>
            <h1 className="mt-3 text-4xl font-black sm:text-5xl">Small wins, clearly shown.</h1>
            <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">This page counts completed local calendar days, gentle sessions, and steady practice. It is here to help, not pressure you.</p>
          </div>
          <Link
            href="/app"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          >
            Back to today
          </Link>
        </div>

        {completedSessions.length === 1 ? (
          <section className="mt-8 rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5">
            <h2 className="text-2xl font-black">First workout completed.</h2>
            <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">Nice start. A weekly trend appears after more completed days.</p>
          </section>
        ) : null}

        {returningAfterMissedWeek ? (
          <section className="mt-8 rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5">
            <h2 className="text-2xl font-black">Ready when you are.</h2>
            <p className="mt-3 text-sm font-bold leading-6 text-[var(--muted)]">This week is still open. A short low-energy session counts if that is the best fit today.</p>
          </section>
        ) : null}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Workouts completed" value={String(completedSessions.length)} note="Program and low-energy sessions both count as completed activity." />
          <MetricCard label="Minutes moved" value={String(totalMinutes)} note="Rounded from completed workout time." />
          <MetricCard label="Current streak" value={`${currentStreak} day${currentStreak === 1 ? "" : "s"}`} note="Uses completed local dates." />
          <MetricCard label="Longest streak" value={`${longestStreak} day${longestStreak === 1 ? "" : "s"}`} />
          <MetricCard label="Weekly completion rate" value={`${weeklyCompletionRate}%`} note={`${currentWeekActiveDays} of ${plannedDays} planned active days this week.`} />
          <MetricCard label="Low-energy sessions" value={String(lowEnergyCount)} note="Gentle sessions are tracked honestly and count for habit activity." />
          <MetricCard label="Top category" value={normalizeLabel(mostFrequentCategory)} note="Based on completed non-skipped exercise categories." />
          <MetricCard label="Trend status" value={activeWeekCount > 1 ? "Building" : "Early"} note={activeWeekCount > 1 ? "You have activity in more than one recent week." : "More weeks will make this clearer."} />
        </section>

        <section className="mt-8 grid gap-5 xl:grid-cols-[1fr_1fr]">
          <WeeklyActivityChart buckets={weeklyBuckets} plannedDays={plannedDays} />
          <RecentCompletionsChart points={recentPoints} />
        </section>

        <section className="mt-8 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-2xl font-black">Recent workout history</h2>
          <div className="mt-5 grid gap-3">
            {completedSessions.slice(0, 10).map((session) => (
              <div key={session.id} className="grid gap-2 rounded-2xl border border-[var(--border)] p-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                <div>
                  <p className="font-black">{completionTypeLabel(session.session_type)}</p>
                  <p className="text-sm font-bold text-[var(--muted)]">{session.completed_local_date ? formatShortDate(session.completed_local_date) : "Completed"}</p>
                </div>
                <span className="rounded-full bg-[var(--soft-lime)] px-3 py-1 text-sm font-black">{Math.max(1, formatMinutes(session.total_seconds))} min</span>
                <span className="rounded-full border border-[var(--border)] px-3 py-1 text-sm font-black">{session.session_type === "low_energy" ? "Gentle" : "Workout"}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
