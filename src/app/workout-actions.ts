"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { captureServerProductEvent } from "@/lib/analytics/server";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { logServerError } from "@/lib/monitoring/server";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { lowEnergyExerciseTemplates } from "@/lib/workout/low-energy";
import {
  startLowEnergyWorkoutSchema,
  startProgramWorkoutSchema,
  workoutCompletionSchema,
  workoutProgressSchema,
  type WorkoutCompletionInput,
  type WorkoutDifficultyFeedback,
  type WorkoutProgressInput
} from "@/lib/workout/schemas";

export type WorkoutActionState = {
  message: string;
  ok: boolean;
};

function firstZodError(error: { issues: Array<{ message: string }> }): string {
  return error.issues[0]?.message ?? "Check the workout data and try again.";
}

function difficultyFeedbackToRating(feedback: WorkoutDifficultyFeedback): number {
  if (feedback === "too_easy") {
    return 1;
  }

  if (feedback === "too_hard") {
    return 5;
  }

  return 3;
}

async function getExistingSessionByClientId(userId: string, clientSessionId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("workout_sessions")
    .select("id, status")
    .eq("user_id", userId)
    .eq("client_session_id", clientSessionId)
    .maybeSingle();

  return data;
}

async function saveWorkoutProgress(userId: string, input: WorkoutProgressInput): Promise<WorkoutActionState> {
  const supabase = await createSupabaseServerClient();
  const { data: session, error: sessionError } = await supabase
    .from("workout_sessions")
    .select("id")
    .eq("id", input.workoutSessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (sessionError || !session) {
    if (sessionError) {
      logServerError(sessionError, { action: "save_workout_progress", reason: "session_lookup_failed", route: "/app/workout" });
    }
    return { ok: false, message: "Workout session was not found." };
  }

  for (const exercise of input.exercises) {
    const { error: exerciseError } = await supabase
      .from("workout_session_exercises")
      .update({
        completed_duration_seconds: exercise.completedDurationSeconds,
        completed_reps: exercise.completedReps,
        completed_sets: exercise.completedSets,
        replacement_exercise_id: exercise.replacementExerciseId,
        skipped: exercise.skipped
      })
      .eq("id", exercise.sessionExerciseId)
      .eq("workout_session_id", input.workoutSessionId);

    if (exerciseError) {
      logServerError(exerciseError, { action: "save_workout_progress", reason: "session_exercise_update_failed", route: "/app/workout" });
      return { ok: false, message: "We could not save one exercise. Please retry before closing." };
    }

    if (exercise.sets.length > 0) {
      const { error: setError } = await supabase.from("workout_set_logs").upsert(
        exercise.sets.map((setLog) => ({
          completed: setLog.completed,
          duration_seconds: setLog.durationSeconds,
          reps_completed: setLog.repsCompleted,
          set_number: setLog.setNumber,
          workout_session_exercise_id: exercise.sessionExerciseId
        })),
        { onConflict: "workout_session_exercise_id,set_number" }
      );

      if (setError) {
        logServerError(setError, { action: "save_workout_progress", reason: "set_log_upsert_failed", route: "/app/workout" });
        return { ok: false, message: "We could not save your set log. Please retry before closing." };
      }
    }
  }

  return { ok: true, message: "Workout progress saved." };
}

export async function startProgramDayWorkoutAction(input: unknown): Promise<void> {
  const parsed = startProgramWorkoutSchema.safeParse(input);

  if (!parsed.success || !isSupabaseConfigured()) {
    redirect("/app");
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const existingSession = await getExistingSessionByClientId(userId, parsed.data.clientSessionId);

  if (existingSession) {
    redirect(existingSession.status === "completed" ? `/app/workout/${existingSession.id}/summary` : `/app/workout/${existingSession.id}`);
  }

  const { data: userProgram } = await supabase
    .from("user_programs")
    .select("id, program_id")
    .eq("id", parsed.data.userProgramId)
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (!userProgram) {
    redirect("/app");
  }

  const { data: programDay } = await supabase
    .from("program_days")
    .select("id")
    .eq("id", parsed.data.programDayId)
    .eq("program_id", userProgram.program_id)
    .maybeSingle();

  if (!programDay) {
    redirect("/app");
  }

  const { data: programExercises } = await supabase
    .from("program_day_exercises")
    .select("exercise_id, position, target_sets, target_reps_min, target_reps_max, target_duration_seconds, notes")
    .eq("program_day_id", programDay.id)
    .order("position", { ascending: true });

  if (!programExercises || programExercises.length === 0) {
    redirect("/app");
  }

  const { data: session, error: sessionError } = await supabase
    .from("workout_sessions")
    .insert({
      client_session_id: parsed.data.clientSessionId,
      program_day_id: programDay.id,
      session_type: "program",
      status: "in_progress",
      user_id: userId,
      user_program_id: userProgram.id
    })
    .select("id")
    .single();

  if (sessionError || !session) {
    if (sessionError) {
      logServerError(sessionError, { action: "start_program_workout", reason: "session_insert_failed", route: "/app" });
    }
    redirect("/app");
  }

  const { error: exerciseError } = await supabase.from("workout_session_exercises").insert(
    programExercises.map((exercise) => ({
      exercise_id: exercise.exercise_id,
      notes: exercise.notes,
      position: exercise.position,
      target_duration_seconds: exercise.target_duration_seconds,
      target_reps_max: exercise.target_reps_max,
      target_reps_min: exercise.target_reps_min,
      target_sets: exercise.target_sets,
      workout_session_id: session.id
    }))
  );

  if (exerciseError) {
    logServerError(exerciseError, { action: "start_program_workout", reason: "session_exercises_insert_failed", route: "/app" });
    redirect("/app");
  }

  const { data: profile } = await supabase.from("profiles").select("analytics_consent").eq("id", userId).maybeSingle();
  await captureServerProductEvent({
    consent: Boolean(profile?.analytics_consent),
    distinctId: userId,
    event: "workout_started",
    properties: { source: "dashboard", workoutKind: "program" }
  });

  redirect(`/app/workout/${session.id}`);
}

export async function startLowEnergyWorkoutAction(input: unknown): Promise<void> {
  const parsed = startLowEnergyWorkoutSchema.safeParse(input);

  if (!parsed.success || !isSupabaseConfigured()) {
    redirect("/app");
  }

  const userId = await requireVerifiedUserId();
  const existingSession = await getExistingSessionByClientId(userId, parsed.data.clientSessionId);

  if (existingSession) {
    redirect(existingSession.status === "completed" ? `/app/workout/${existingSession.id}/summary` : `/app/workout/${existingSession.id}`);
  }

  const supabase = await createSupabaseServerClient();
  const lowEnergySlugs = lowEnergyExerciseTemplates.map((exercise) => exercise.slug);
  const { data: exercises } = await supabase.from("exercises").select("id, slug").in("slug", lowEnergySlugs).eq("is_active", true);
  const exercisesBySlug = new Map((exercises ?? []).map((exercise) => [exercise.slug, exercise.id]));
  const orderedExerciseIds = lowEnergySlugs.map((slug) => exercisesBySlug.get(slug)).filter((id): id is string => Boolean(id));

  if (orderedExerciseIds.length === 0) {
    redirect("/app");
  }

  const { data: session, error: sessionError } = await supabase
    .from("workout_sessions")
    .insert({
      client_session_id: parsed.data.clientSessionId,
      session_type: "low_energy",
      status: "in_progress",
      user_id: userId
    })
    .select("id")
    .single();

  if (sessionError || !session) {
    if (sessionError) {
      logServerError(sessionError, { action: "start_low_energy_workout", reason: "session_insert_failed", route: "/app" });
    }
    redirect("/app");
  }

  const { error: exerciseError } = await supabase.from("workout_session_exercises").upsert(
    orderedExerciseIds.map((exerciseId, index) => ({
      exercise_id: exerciseId,
      notes: "Low-energy mode keeps the habit alive with gentle movement.",
      position: index + 1,
      target_duration_seconds: lowEnergyExerciseTemplates[index]?.durationSeconds ?? 60,
      target_sets: 1,
      workout_session_id: session.id
    })),
    { onConflict: "workout_session_id,position" }
  );

  if (exerciseError) {
    logServerError(exerciseError, { action: "start_low_energy_workout", reason: "session_exercises_insert_failed", route: "/app" });
    redirect("/app");
  }

  const { data: profile } = await supabase.from("profiles").select("analytics_consent").eq("id", userId).maybeSingle();
  await captureServerProductEvent({
    consent: Boolean(profile?.analytics_consent),
    distinctId: userId,
    event: "low_energy_mode_started",
    properties: { source: "dashboard", workoutKind: "low_energy" }
  });

  redirect(`/app/workout/${session.id}`);
}

export async function saveWorkoutProgressAction(input: unknown): Promise<WorkoutActionState> {
  const parsed = workoutProgressSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error) };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Supabase is not configured yet." };
  }

  const userId = await requireVerifiedUserId();

  return saveWorkoutProgress(userId, parsed.data);
}

export async function completeWorkoutAction(input: WorkoutCompletionInput): Promise<WorkoutActionState> {
  const parsed = workoutCompletionSchema.safeParse(input);

  if (!parsed.success) {
    return { ok: false, message: firstZodError(parsed.error) };
  }

  if (!isSupabaseConfigured()) {
    return { ok: false, message: "Supabase is not configured yet." };
  }

  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: session, error: sessionError } = await supabase
    .from("workout_sessions")
    .select("id, completed_at")
    .eq("id", parsed.data.workoutSessionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (sessionError || !session) {
    if (sessionError) {
      logServerError(sessionError, { action: "complete_workout", reason: "session_lookup_failed", route: "/app/workout" });
    }
    return { ok: false, message: "Workout session was not found." };
  }

  const progressResult = await saveWorkoutProgress(userId, {
    exercises: parsed.data.exercises,
    workoutSessionId: parsed.data.workoutSessionId
  });

  if (!progressResult.ok) {
    return progressResult;
  }

  const { error: completionError } = await supabase
    .from("workout_sessions")
    .update({
      completed_at: session.completed_at ?? new Date().toISOString(),
      completed_local_date: parsed.data.completedLocalDate,
      difficulty_rating: difficultyFeedbackToRating(parsed.data.difficultyFeedback),
      status: "completed",
      total_seconds: parsed.data.totalSeconds
    })
    .eq("id", parsed.data.workoutSessionId)
    .eq("user_id", userId);

  if (completionError) {
    logServerError(completionError, { action: "complete_workout", reason: "completion_update_failed", route: "/app/workout" });
    return { ok: false, message: "Workout progress was saved, but completion failed. Please retry." };
  }

  const { data: completedProfile } = await supabase.from("profiles").select("analytics_consent").eq("id", userId).maybeSingle();
  await captureServerProductEvent({
    consent: Boolean(completedProfile?.analytics_consent),
    distinctId: userId,
    event: "workout_completed"
  });

  revalidatePath("/app");
  revalidatePath(`/app/workout/${parsed.data.workoutSessionId}/summary`);

  return { ok: true, message: "Workout completed." };
}
