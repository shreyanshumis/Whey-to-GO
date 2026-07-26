import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { WorkoutPlayer, type WorkoutAlternative, type WorkoutDraftSet, type WorkoutExercise, type WorkoutPlayerData } from "@/components/workout/workout-player";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database, Json } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type WorkoutPageProps = {
  params: Promise<{
    sessionId: string;
  }>;
};

type ExerciseRow = Database["public"]["Tables"]["exercises"]["Row"];
type LoadedExercise = Pick<
  ExerciseRow,
  "animation_key" | "common_mistakes" | "estimated_seconds" | "id" | "instructions" | "name" | "progression_slug" | "regression_slug" | "safety_notes" | "slug"
>;
type SessionExerciseRow = Database["public"]["Tables"]["workout_session_exercises"]["Row"];
type SetLogRow = Database["public"]["Tables"]["workout_set_logs"]["Row"];

const sessionParamsSchema = z.object({
  sessionId: z.string().uuid()
});

function jsonToStringArray(value: Json): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

function buildAlternative(exercise: LoadedExercise | undefined): WorkoutAlternative | null {
  if (!exercise) {
    return null;
  }

  return {
    animationKey: exercise.animation_key,
    exerciseId: exercise.id,
    instructions: jsonToStringArray(exercise.instructions),
    name: exercise.name,
    slug: exercise.slug
  };
}

function buildWorkoutExercise(
  sessionExercise: SessionExerciseRow,
  exercise: LoadedExercise,
  alternativesBySlug: Map<string, LoadedExercise>,
  restSeconds: number,
  setLogs: SetLogRow[]
): WorkoutExercise {
  return {
    animationKey: exercise.animation_key,
    commonMistakes: jsonToStringArray(exercise.common_mistakes),
    exerciseId: exercise.id,
    estimatedSeconds: exercise.estimated_seconds,
    harderAlternative: buildAlternative(exercise.progression_slug ? alternativesBySlug.get(exercise.progression_slug) : undefined),
    initialCompletedDurationSeconds: sessionExercise.completed_duration_seconds,
    initialCompletedReps: sessionExercise.completed_reps,
    initialCompletedSets: sessionExercise.completed_sets,
    initialReplacementExerciseId: sessionExercise.replacement_exercise_id,
    initialSets: setLogs.map(
      (setLog): WorkoutDraftSet => ({
        completed: setLog.completed,
        durationSeconds: setLog.duration_seconds,
        repsCompleted: setLog.reps_completed,
        setNumber: setLog.set_number
      })
    ),
    initialSkipped: sessionExercise.skipped,
    instructions: jsonToStringArray(exercise.instructions),
    name: exercise.name,
    position: sessionExercise.position,
    restSeconds,
    saferAlternative: buildAlternative(exercise.regression_slug ? alternativesBySlug.get(exercise.regression_slug) : undefined),
    sessionExerciseId: sessionExercise.id,
    targetDurationSeconds: sessionExercise.target_duration_seconds,
    targetRepsMax: sessionExercise.target_reps_max,
    targetRepsMin: sessionExercise.target_reps_min,
    targetSets: sessionExercise.target_sets
  };
}

export default async function WorkoutSessionPage({ params }: WorkoutPageProps) {
  const parsedParams = sessionParamsSchema.safeParse(await params);

  if (!parsedParams.success) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="Workout link is not valid." message="Open a workout from your dashboard so WTG can load the right session." />
      </main>
    );
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: session, error: sessionError } = await supabase
    .from("workout_sessions")
    .select("id, program_day_id, session_type, status")
    .eq("id", parsedParams.data.sessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (sessionError) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load this workout." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="Workout not found." message="This session may have been completed, discarded, or created on another account." />
        <Link
          href="/app"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
        >
          Back to dashboard
        </Link>
      </main>
    );
  }

  if (session.status === "completed") {
    redirect(`/app/workout/${session.id}/summary`);
  }

  const { data: sessionExercises, error: sessionExercisesError } = await supabase
    .from("workout_session_exercises")
    .select(
      "id, workout_session_id, exercise_id, position, target_sets, target_reps_min, target_reps_max, target_duration_seconds, completed_sets, completed_reps, completed_duration_seconds, skipped, replacement_exercise_id, notes"
    )
    .eq("workout_session_id", session.id)
    .order("position", { ascending: true });

  if (sessionExercisesError) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load the exercise list." message="The session exists, but its exercises could not be loaded." />
      </main>
    );
  }

  if (!sessionExercises || sessionExercises.length === 0) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="This workout has no exercises." message="Go back to the dashboard and start a fresh workout." />
      </main>
    );
  }

  const exerciseIds = Array.from(new Set(sessionExercises.map((exercise) => exercise.exercise_id)));
  const sessionExerciseIds = sessionExercises.map((exercise) => exercise.id);
  const { data: exercises, error: exercisesError } = await supabase
    .from("exercises")
    .select("id, slug, name, animation_key, instructions, common_mistakes, safety_notes, regression_slug, progression_slug, estimated_seconds")
    .in("id", exerciseIds);

  if (exercisesError || !exercises) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load exercise details." message="Please retry from your dashboard before starting." />
      </main>
    );
  }

  const exercisesById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const { data: setLogs } = await supabase
    .from("workout_set_logs")
    .select("id, workout_session_exercise_id, set_number, reps_completed, duration_seconds, completed, created_at")
    .in("workout_session_exercise_id", sessionExerciseIds)
    .order("set_number", { ascending: true });
  const setLogsBySessionExerciseId = new Map<string, SetLogRow[]>();

  for (const setLog of setLogs ?? []) {
    const existing = setLogsBySessionExerciseId.get(setLog.workout_session_exercise_id) ?? [];
    existing.push(setLog);
    setLogsBySessionExerciseId.set(setLog.workout_session_exercise_id, existing);
  }
  const alternativeSlugs = Array.from(
    new Set(
      exercises.flatMap((exercise) => [exercise.regression_slug, exercise.progression_slug]).filter((slug): slug is string => Boolean(slug))
    )
  );
  const { data: alternatives } =
    alternativeSlugs.length > 0
      ? await supabase
          .from("exercises")
          .select("id, slug, name, animation_key, instructions, common_mistakes, safety_notes, regression_slug, progression_slug, estimated_seconds")
          .in("slug", alternativeSlugs)
      : { data: [] };
  const alternativesBySlug = new Map((alternatives ?? []).map((exercise) => [exercise.slug, exercise]));
  const [{ data: programDay }, { data: programExerciseRows }] = await Promise.all([
    session.program_day_id
      ? supabase.from("program_days").select("title, focus, estimated_minutes").eq("id", session.program_day_id).maybeSingle()
      : Promise.resolve({ data: null }),
    session.program_day_id
      ? supabase.from("program_day_exercises").select("exercise_id, position, rest_seconds").eq("program_day_id", session.program_day_id)
      : Promise.resolve({ data: [] })
  ]);
  const restSecondsByPosition = new Map((programExerciseRows ?? []).map((exercise) => [exercise.position, exercise.rest_seconds]));
  const playerExercises = sessionExercises
    .map((sessionExercise) => {
      const exercise = exercisesById.get(sessionExercise.exercise_id);

      if (!exercise) {
        return null;
      }

      return buildWorkoutExercise(sessionExercise, exercise, alternativesBySlug, restSecondsByPosition.get(sessionExercise.position) ?? 30, setLogsBySessionExerciseId.get(sessionExercise.id) ?? []);
    })
    .filter((exercise): exercise is WorkoutExercise => Boolean(exercise));

  if (playerExercises.length === 0) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="Exercise details are missing." message="This workout cannot be played until its exercises are available." />
      </main>
    );
  }

  const workout: WorkoutPlayerData = {
    estimatedMinutes: programDay?.estimated_minutes ?? (session.session_type === "low_energy" ? 7 : Math.max(5, Math.round(playerExercises.reduce((total, exercise) => total + exercise.estimatedSeconds, 0) / 60))),
    exercises: playerExercises,
    focus: programDay?.focus ?? (session.session_type === "low_energy" ? "gentle habit session" : session.session_type),
    sessionId: session.id,
    title: programDay?.title ?? (session.session_type === "low_energy" ? "7-minute low-energy reset" : "Guided workout")
  };

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <WorkoutPlayer workout={workout} />
      </div>
    </main>
  );
}
