import { NextResponse } from "next/server";
import { getVerifiedUserId } from "@/lib/auth/session";
import { logServerError } from "@/lib/monitoring/server";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ message: "Supabase is not configured." }, { status: 503 });
  }

  const userId = await getVerifiedUserId();

  if (!userId) {
    return NextResponse.json({ message: "Sign in to export your data." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: profile, error: profileError }, { data: userPrograms, error: userProgramsError }, { data: reminders, error: remindersError }, { data: sessions, error: sessionsError }] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("user_programs").select("*").eq("user_id", userId).order("created_at", { ascending: true }),
      supabase.from("reminder_preferences").select("*").eq("user_id", userId).maybeSingle(),
      supabase.from("workout_sessions").select("*").eq("user_id", userId).order("created_at", { ascending: true })
    ]);

  const firstError = profileError ?? userProgramsError ?? remindersError ?? sessionsError;

  if (firstError) {
    logServerError(firstError, { action: "export_user_data", route: "/app/settings/data/export" });
    return NextResponse.json({ message: "We could not export your data right now." }, { status: 500 });
  }

  const programIds = Array.from(new Set((userPrograms ?? []).map((program) => program.program_id)));
  const sessionIds = (sessions ?? []).map((session) => session.id);
  const [{ data: programs, error: programsError }, { data: sessionExercises, error: sessionExercisesError }] = await Promise.all([
    programIds.length > 0 ? supabase.from("programs").select("id, slug, title, description, goal, level, equipment, days_per_week, estimated_minutes").in("id", programIds) : { data: [], error: null },
    sessionIds.length > 0 ? supabase.from("workout_session_exercises").select("*").in("workout_session_id", sessionIds).order("position", { ascending: true }) : { data: [], error: null }
  ]);

  const sessionExerciseIds = (sessionExercises ?? []).map((exercise) => exercise.id);
  const { data: setLogs, error: setLogsError } =
    sessionExerciseIds.length > 0
      ? await supabase.from("workout_set_logs").select("*").in("workout_session_exercise_id", sessionExerciseIds).order("set_number", { ascending: true })
      : { data: [], error: null };

  const relatedError = programsError ?? sessionExercisesError ?? setLogsError;

  if (relatedError) {
    logServerError(relatedError, { action: "export_user_data", route: "/app/settings/data/export" });
    return NextResponse.json({ message: "We could not export your workout details right now." }, { status: 500 });
  }

  type ExportedSetLog = NonNullable<typeof setLogs>[number];
  type ExportedSessionExercise = NonNullable<typeof sessionExercises>[number];

  const setLogsBySessionExercise = new Map<string, ExportedSetLog[]>();

  for (const log of setLogs ?? []) {
    const existing = setLogsBySessionExercise.get(log.workout_session_exercise_id) ?? [];
    existing.push(log);
    setLogsBySessionExercise.set(log.workout_session_exercise_id, existing);
  }

  const exercisesBySession = new Map<string, Array<ExportedSessionExercise & { set_logs: ExportedSetLog[] }>>();

  for (const exercise of sessionExercises ?? []) {
    const existing = exercisesBySession.get(exercise.workout_session_id) ?? [];
    existing.push({
      ...exercise,
      set_logs: setLogsBySessionExercise.get(exercise.id) ?? []
    });
    exercisesBySession.set(exercise.workout_session_id, existing);
  }

  const exportPayload = {
    exported_at: new Date().toISOString(),
    product: "WTG Home Fitness",
    profile,
    reminder_preferences: reminders,
    shared_programs_referenced: programs ?? [],
    user_programs: userPrograms ?? [],
    workout_sessions: (sessions ?? []).map((session) => ({
      ...session,
      exercises: exercisesBySession.get(session.id) ?? []
    }))
  };

  return new NextResponse(JSON.stringify(exportPayload, null, 2), {
    headers: {
      "Content-Disposition": `attachment; filename="wtg-data-export-${new Date().toISOString().slice(0, 10)}.json"`,
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}
