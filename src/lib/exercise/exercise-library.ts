import type { Json } from "@/lib/supabase/types";

export type ExerciseFilterState = {
  bodyFocus: string;
  category: string;
  difficulty: number | null;
  equipment: string;
  lowImpactOnly: boolean;
  query: string;
};

export function jsonToStringArray(value: Json): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === "string");
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds} sec`;
  }

  const minutes = Math.round(seconds / 60);
  return `${minutes} min`;
}

export function formatEquipment(equipment: string[]): string {
  return equipment.length > 0 ? equipment.join(", ") : "No equipment";
}

export function normalizeLabel(value: string): string {
  return value
    .split("_")
    .join(" ")
    .split("-")
    .join(" ");
}

export function getFirstSearchParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

export function parseExerciseFilters(searchParams: Record<string, string | string[] | undefined>): ExerciseFilterState {
  const difficultyValue = Number(getFirstSearchParam(searchParams.difficulty));

  return {
    bodyFocus: getFirstSearchParam(searchParams.bodyFocus).trim(),
    category: getFirstSearchParam(searchParams.category).trim(),
    difficulty: Number.isInteger(difficultyValue) && difficultyValue >= 1 && difficultyValue <= 5 ? difficultyValue : null,
    equipment: getFirstSearchParam(searchParams.equipment).trim(),
    lowImpactOnly: getFirstSearchParam(searchParams.lowImpact) === "true",
    query: getFirstSearchParam(searchParams.q).trim()
  };
}
