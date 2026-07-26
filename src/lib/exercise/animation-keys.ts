export const exerciseAnimationKeys = [
  "squat",
  "wall_pushup",
  "incline_pushup",
  "knee_pushup",
  "glute_bridge",
  "lunge",
  "calf_raise",
  "wall_sit",
  "bird_dog",
  "dead_bug",
  "plank",
  "march",
  "step_touch",
  "shadow_box",
  "mountain_climber",
  "jumping_jack",
  "cat_cow",
  "stretch",
  "superman",
  "shoulder_tap"
] as const;

export type ExerciseAnimationKey = (typeof exerciseAnimationKeys)[number];

export function isExerciseAnimationKey(value: string): value is ExerciseAnimationKey {
  return exerciseAnimationKeys.includes(value as ExerciseAnimationKey);
}
