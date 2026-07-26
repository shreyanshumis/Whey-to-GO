import Link from "next/link";
import { redirect } from "next/navigation";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { WorkoutStartControls } from "@/components/workout/workout-start-controls";
import { formatWeekdays, getTodayWeekday } from "@/lib/app/format";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type ProgramDay = {
  day_number: number;
  estimated_minutes: number;
  focus: string;
  id: string;
  is_recovery_day: boolean;
  title: string;
};

function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getWeekBounds() {
  const today = new Date();
  const start = new Date(today);
  const dayOffset = today.getDay() === 0 ? 6 : today.getDay() - 1;
  start.setDate(today.getDate() - dayOffset);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return { end: toDateInput(end), start: toDateInput(start) };
}

function getCurrentStreak(completedDates: string[]): number {
  const completed = new Set(completedDates);
  const cursor = new Date();

  if (!completed.has(toDateInput(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;

  while (completed.has(toDateInput(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function pickTodayWorkout(programDays: ProgramDay[], scheduledWeekdays: number[]): ProgramDay | null {
  const todayWeekday = getTodayWeekday();
  const sortedSchedule = scheduledWeekdays.slice().sort((left, right) => left - right);
  const schedulePosition = sortedSchedule.indexOf(todayWeekday);

  if (schedulePosition === -1 || programDays.length === 0) {
    return null;
  }

  return programDays[schedulePosition % programDays.length] ?? programDays[0] ?? null;
}

export default async function DashboardPage() {
  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("display_name, onboarding_completed, minutes_per_session, days_per_week, weekly_schedule, timezone")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load your profile." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  if (!profile?.onboarding_completed) {
    redirect("/app/onboarding");
  }

  const { data: activeProgram } = await supabase
    .from("user_programs")
    .select("id, current_week, program_id, scheduled_weekdays")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!activeProgram) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <EmptyState title="Choose a plan to begin." message="Your workout history stays safe. Pick one beginner plan and WTG will show today's session here." />
          <Link
            href="/app/plans"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          >
            View plans
          </Link>
        </div>
      </main>
    );
  }

  const [{ data: program }, { data: programDays }, totalCompletedResult, weeklyCompletedResult, streakResult] = await Promise.all([
    supabase.from("programs").select("title, estimated_minutes").eq("id", activeProgram.program_id).maybeSingle(),
    supabase
      .from("program_days")
      .select("id, day_number, title, focus, estimated_minutes, is_recovery_day")
      .eq("program_id", activeProgram.program_id)
      .eq("week_number", activeProgram.current_week)
      .order("day_number", { ascending: true }),
    supabase.from("workout_sessions").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("status", "completed"),
    supabase
      .from("workout_sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "completed")
      .gte("completed_local_date", getWeekBounds().start)
      .lte("completed_local_date", getWeekBounds().end),
    supabase
      .from("workout_sessions")
      .select("completed_local_date")
      .eq("user_id", userId)
      .eq("status", "completed")
      .not("completed_local_date", "is", null)
      .order("completed_local_date", { ascending: false })
      .limit(60)
  ]);

  const workoutDays = programDays ?? [];
  const todayWorkout = pickTodayWorkout(workoutDays, activeProgram.scheduled_weekdays);
  const isRestOrRecoveryDay = !todayWorkout || todayWorkout.is_recovery_day;
  const recommendedTitle = todayWorkout?.title ?? "Easy Reset";
  const recommendedFocus = todayWorkout?.focus ?? "mobility and light movement";
  const recommendedMinutes = todayWorkout?.estimated_minutes ?? Math.min(profile.minutes_per_session ?? program?.estimated_minutes ?? 10, 10);
  const plannedWorkouts = profile.days_per_week ?? activeProgram.scheduled_weekdays.length;
  const weeklyCompleted = weeklyCompletedResult.count ?? 0;
  const totalCompleted = totalCompletedResult.count ?? 0;
  const streak = getCurrentStreak((streakResult.data ?? []).map((session) => session.completed_local_date).filter((date): date is string => Boolean(date)));
  const displayName = profile.display_name?.trim() || "there";

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Dashboard</p>
        <h1 className="mt-3 text-4xl font-black">Hi, {displayName}.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">You are building consistency. One clear session is enough for today.</p>

        <section className="mt-8 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Today&apos;s workout</p>
              <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">{isRestOrRecoveryDay ? "Recovery day: move gently." : recommendedTitle}</h2>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-[var(--muted)]">
                {isRestOrRecoveryDay
                  ? "No intense session is scheduled today. A short mobility reset keeps the habit alive without pressure."
                  : `Focus: ${recommendedFocus}. Keep the pace beginner-friendly and use easier alternatives whenever needed.`}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <span className="rounded-full bg-[var(--soft-lime)] px-4 py-2 text-sm font-black">{recommendedFocus}</span>
                <span className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-black">{recommendedMinutes} min</span>
                <span className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-black">{program?.title ?? "Active plan"}</span>
              </div>
              <div className="mt-8">
                <WorkoutStartControls canStartProgramWorkout={!isRestOrRecoveryDay && Boolean(todayWorkout)} programDayId={todayWorkout?.id ?? null} userProgramId={activeProgram.id} />
              </div>
            </div>
            <aside className="rounded-3xl border border-[var(--border)] bg-[var(--soft-lime)] p-5">
              <p className="text-sm font-black text-[var(--muted)]">This week</p>
              <p className="mt-3 text-3xl font-black">
                {weeklyCompleted} of {plannedWorkouts}
              </p>
              <p className="mt-2 font-bold text-[var(--muted)]">planned workouts completed</p>
              <div className="mt-6 grid gap-3">
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-sm font-black text-[var(--muted)]">Current streak</p>
                  <p className="mt-1 text-2xl font-black">{streak} days</p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-sm font-black text-[var(--muted)]">Total completed</p>
                  <p className="mt-1 text-2xl font-black">{totalCompleted}</p>
                </div>
                <div className="rounded-2xl bg-white p-4">
                  <p className="text-sm font-black text-[var(--muted)]">Schedule</p>
                  <p className="mt-1 font-black">{formatWeekdays(activeProgram.scheduled_weekdays)}</p>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
