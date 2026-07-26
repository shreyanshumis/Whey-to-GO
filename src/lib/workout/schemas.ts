import { z } from "zod";

export const workoutDifficultyFeedbackSchema = z.enum(["too_easy", "just_right", "too_hard"]);

export const workoutSetCompletionSchema = z.object({
  completed: z.boolean(),
  durationSeconds: z.number().int().min(0).max(1800).nullable(),
  repsCompleted: z.number().int().min(0).max(250).nullable(),
  setNumber: z.number().int().min(1).max(20)
});

export const workoutExerciseCompletionSchema = z.object({
  completedDurationSeconds: z.number().int().min(0).max(86400).nullable(),
  completedReps: z.number().int().min(0).max(500).nullable(),
  completedSets: z.number().int().min(0).max(20),
  exerciseId: z.string().uuid(),
  position: z.number().int().min(1),
  replacementExerciseId: z.string().uuid().nullable(),
  sessionExerciseId: z.string().uuid(),
  sets: z.array(workoutSetCompletionSchema),
  skipped: z.boolean()
});

export const workoutCompletionSchema = z.object({
  completedLocalDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  difficultyFeedback: workoutDifficultyFeedbackSchema,
  exercises: z.array(workoutExerciseCompletionSchema),
  totalSeconds: z.number().int().min(0).max(86400),
  workoutSessionId: z.string().uuid()
});

export const startProgramWorkoutSchema = z.object({
  clientSessionId: z.string().uuid(),
  programDayId: z.string().uuid(),
  userProgramId: z.string().uuid()
});

export const startLowEnergyWorkoutSchema = z.object({
  clientSessionId: z.string().uuid()
});

export const workoutProgressSchema = z.object({
  exercises: z.array(workoutExerciseCompletionSchema),
  workoutSessionId: z.string().uuid()
});

export type WorkoutCompletionInput = z.infer<typeof workoutCompletionSchema>;
export type WorkoutDifficultyFeedback = z.infer<typeof workoutDifficultyFeedbackSchema>;
export type WorkoutProgressInput = z.infer<typeof workoutProgressSchema>;
