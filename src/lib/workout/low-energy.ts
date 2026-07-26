export type LowEnergyExerciseTemplate = {
  durationSeconds: number;
  slug: string;
};

export const lowEnergyExerciseTemplates: LowEnergyExerciseTemplate[] = [
  { durationSeconds: 60, slug: "marching-in-place" },
  { durationSeconds: 75, slug: "cat-cow" },
  { durationSeconds: 75, slug: "childs-pose" },
  { durationSeconds: 60, slug: "shoulder-circles" },
  { durationSeconds: 75, slug: "bird-dog" },
  { durationSeconds: 75, slug: "hamstring-stretch" }
];

export function getLowEnergyTotalSeconds(): number {
  return lowEnergyExerciseTemplates.reduce((total, exercise) => total + exercise.durationSeconds, 0);
}
