import Link from "next/link";
import { z } from "zod";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type WorkoutSummaryPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

type ExerciseSummary = {
  completed_sets: number;
  exercise_id: string;
  replacement_exercise_id: string | null;
  skipped: boolean;
};

type ExerciseLookup = {
  id: string;
  name: string;
  progression_slug: string | null;
  regression_slug: string | null;
  slug: string;
};

const summaryParamsSchema = z.object({
  sessionId: z.string().uuid()
});

function toDateInput(date: Date): string {
  return date.toISOString().slice(0, 10);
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

function difficultyLabel(rating: number | null): string {
  if (rating === 1) {
    return "Too easy";
  }

  if (rating === 5) {
    return "Too hard";
  }

  return "Just right";
}

function adaptiveCopy(rating: number | null, exercises: ExerciseLookup[], alternativesBySlug: Map<string, ExerciseLookup>): string {
  if (rating === 5) {
    const exercise = exercises.find((item) => item.regression_slug && alternativesBySlug.has(item.regression_slug));
    const regression = exercise?.regression_slug ? alternativesBySlug.get(exercise.regression_slug) : undefined;

    if (exercise && regression) {
      return `Next time, keep the jump small: try ${regression.name} instead of ${exercise.name}.`;
    }

    return "Next time, choose the easier option sooner and keep the movement calm.";
  }

  if (rating === 1) {
    const exercise = exercises.find((item) => item.progression_slug && alternativesBySlug.has(item.progression_slug));
    const progression = exercise?.progression_slug ? alternativesBySlug.get(exercise.progression_slug) : undefined;

    if (exercise && progression) {
      return `Next time, consider ${progression.name} instead of ${exercise.name}. Keep it gradual.`;
    }

    return "Next time, add a small challenge only if your form still feels steady.";
  }

  return "This level was a good match. Keep the same movement next time and build consistency.";
}

export default async function WorkoutSummaryPage({ params }: WorkoutSummaryPageProps) {
  const parsedParams = summaryParamsSchema.safeParse(await params);

  if (!parsedParams.success) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="Summary link is not valid." message="Open completed workouts from your dashboard." />
      </main>
    );
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: session, error: sessionError } = await supabase
    .from("workout_sessions")
    .select("id, status, session_type, total_seconds, difficulty_rating")
    .eq("id", parsedParams.data.sessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (sessionError) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load your summary." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="Summary not found." message="This workout may belong to another account or no longer exist." />
      </main>
    );
  }

  const [{ data: sessionExercises }, { data: streakRows }] = await Promise.all([
    supabase
      .from("workout_session_exercises")
      .select("exercise_id, replacement_exercise_id, completed_sets, skipped")
      .eq("workout_session_id", session.id),
    supabase
      .from("workout_sessions")
      .select("completed_local_date")
      .eq("user_id", userId)
      .eq("status", "completed")
      .not("completed_local_date", "is", null)
      .order("completed_local_date", { ascending: false })
      .limit(60)
  ]);
  const exerciseSummaries: ExerciseSummary[] = sessionExercises ?? [];
  const exerciseIds = Array.from(new Set(exerciseSummaries.map((exercise) => exercise.exercise_id)));
  const { data: exercises } =
    exerciseIds.length > 0
      ? await supabase.from("exercises").select("id, slug, name, regression_slug, progression_slug").in("id", exerciseIds)
      : { data: [] };
  const exerciseLookups: ExerciseLookup[] = exercises ?? [];
  const alternativeSlugs = Array.from(
    new Set(exerciseLookups.flatMap((exercise) => [exercise.regression_slug, exercise.progression_slug]).filter((slug): slug is string => Boolean(slug)))
  );
  const { data: alternatives } =
    alternativeSlugs.length > 0
      ? await supabase.from("exercises").select("id, slug, name, regression_slug, progression_slug").in("slug", alternativeSlugs)
      : { data: [] };
  const alternativesBySlug = new Map((alternatives ?? []).map((exercise) => [exercise.slug, exercise]));
  const completedExercises = exerciseSummaries.filter((exercise) => !exercise.skipped && exercise.completed_sets > 0).length;
  const skippedExercises = exerciseSummaries.filter((exercise) => exercise.skipped).length;
  const minutesMoved = Math.max(1, Math.ceil(session.total_seconds / 60));
  const streak = getCurrentStreak((streakRows ?? []).map((row) => row.completed_local_date).filter((date): date is string => Boolean(date)));
  const isLowEnergy = session.session_type === "low_energy";

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">{isLowEnergy ? "Low-energy session complete" : "Workout completed"}</p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">Workout completed.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-[var(--muted)]">
            {isLowEnergy ? "You chose a smaller session and kept the habit alive. That counts." : "Nice work. The goal is steady practice, not a perfect performance."}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl bg-[var(--soft-lime)] p-5">
              <p className="text-sm font-black text-[var(--muted)]">Minutes moved</p>
              <p className="mt-2 text-3xl font-black">{minutesMoved}</p>
            </div>
            <div className="rounded-3xl border border-[var(--border)] p-5">
              <p className="text-sm font-black text-[var(--muted)]">Exercises completed</p>
              <p className="mt-2 text-3xl font-black">{completedExercises}</p>
            </div>
            <div className="rounded-3xl border border-[var(--border)] p-5">
              <p className="text-sm font-black text-[var(--muted)]">Skipped exercises</p>
              <p className="mt-2 text-3xl font-black">{skippedExercises}</p>
            </div>
            <div className="rounded-3xl border border-[var(--border)] p-5">
              <p className="text-sm font-black text-[var(--muted)]">Difficulty</p>
              <p className="mt-2 text-2xl font-black">{difficultyLabel(session.difficulty_rating)}</p>
            </div>
          </div>

          <section className="mt-8 rounded-3xl border border-[var(--border)] bg-white p-5">
            <h2 className="text-2xl font-black">Next time</h2>
            <p className="mt-3 text-lg font-bold leading-8 text-[var(--muted)]">{adaptiveCopy(session.difficulty_rating, exerciseLookups, alternativesBySlug)}</p>
          </section>

          <section className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--soft-lime)] p-5">
            <h2 className="text-2xl font-black">Streak summary</h2>
            <p className="mt-3 text-lg font-bold text-[var(--muted)]">Current streak: {streak} day{streak === 1 ? "" : "s"}.</p>
          </section>

          <Link
            href="/app"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--lime)] px-6 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          >
            Return to dashboard
          </Link>
        </section>
      </div>
    </main>
  );
}
