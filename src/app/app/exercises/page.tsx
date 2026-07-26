import Link from "next/link";
import { ErrorState } from "@/components/app/app-states";
import { formatDuration, formatEquipment, normalizeLabel, parseExerciseFilters } from "@/lib/exercise/exercise-library";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type ExercisesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

type ExerciseCardRow = {
  body_focus: string[];
  category: string;
  difficulty: number;
  equipment: string[];
  estimated_seconds: number;
  id: string;
  impact_level: string;
  name: string;
  slug: string;
};

function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((left, right) => left.localeCompare(right));
}

function matchesFilters(exercise: ExerciseCardRow, filters: ReturnType<typeof parseExerciseFilters>): boolean {
  const query = filters.query.toLowerCase();

  return (
    (!query || exercise.name.toLowerCase().includes(query)) &&
    (!filters.category || exercise.category === filters.category) &&
    (!filters.bodyFocus || exercise.body_focus.includes(filters.bodyFocus)) &&
    (!filters.equipment || (filters.equipment === "none" ? exercise.equipment.length === 0 : exercise.equipment.includes(filters.equipment))) &&
    (!filters.difficulty || exercise.difficulty === filters.difficulty) &&
    (!filters.lowImpactOnly || exercise.impact_level === "low")
  );
}

export default async function ExercisesPage({ searchParams }: ExercisesPageProps) {
  const filters = parseExerciseFilters(await searchParams);
  const supabase = await createSupabaseServerClient();
  const { data: exercises, error } = await supabase
    .from("exercises")
    .select("id, slug, name, category, body_focus, equipment, difficulty, impact_level, estimated_seconds")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error || !exercises) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load exercises." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  const allExercises: ExerciseCardRow[] = exercises;
  const filteredExercises = allExercises.filter((exercise) => matchesFilters(exercise, filters));
  const categories = uniqueSorted(allExercises.map((exercise) => exercise.category));
  const bodyFocusOptions = uniqueSorted(allExercises.flatMap((exercise) => exercise.body_focus));
  const equipmentOptions = uniqueSorted(allExercises.flatMap((exercise) => exercise.equipment));
  const difficulties = Array.from(new Set(allExercises.map((exercise) => exercise.difficulty))).sort((left, right) => left - right);

  return (
    <main className="px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Exercise library</p>
            <h1 className="mt-3 text-4xl font-black sm:text-5xl">Find beginner-friendly movements.</h1>
            <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">Short practical instructions, local illustrations, and easier options when a movement needs to be calmer.</p>
          </div>
          <Link
            href="/app"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          >
            Back to today
          </Link>
        </div>

        <form className="mt-10 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7" action="/app/exercises">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_repeat(5,minmax(0,1fr))]">
            <label className="text-sm font-black">
              Search
              <input
                name="q"
                defaultValue={filters.query}
                placeholder="Exercise name"
                className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] px-4 font-bold outline-none focus:border-[var(--lime)] focus:ring-4 focus:ring-[var(--soft-lime)]"
              />
            </label>
            <label className="text-sm font-black">
              Category
              <select name="category" defaultValue={filters.category} className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-3 font-bold">
                <option value="">All</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {normalizeLabel(category)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-black">
              Body focus
              <select name="bodyFocus" defaultValue={filters.bodyFocus} className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-3 font-bold">
                <option value="">All</option>
                {bodyFocusOptions.map((focus) => (
                  <option key={focus} value={focus}>
                    {normalizeLabel(focus)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-black">
              Difficulty
              <select name="difficulty" defaultValue={filters.difficulty ?? ""} className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-3 font-bold">
                <option value="">All</option>
                {difficulties.map((difficulty) => (
                  <option key={difficulty} value={difficulty}>
                    {difficulty}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-black">
              Equipment
              <select name="equipment" defaultValue={filters.equipment} className="mt-2 min-h-12 w-full rounded-2xl border border-[var(--border)] bg-white px-3 font-bold">
                <option value="">All</option>
                <option value="none">No equipment</option>
                {equipmentOptions.map((equipment) => (
                  <option key={equipment} value={equipment}>
                    {normalizeLabel(equipment)}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-end">
              <label className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-white px-4 text-sm font-black">
                <input type="checkbox" name="lowImpact" value="true" defaultChecked={filters.lowImpactOnly} className="size-4 accent-[var(--lime)]" />
                No-jump
              </label>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-4">
            <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] hover:bg-[#70c94d]">
              Apply filters
            </button>
            <Link href="/app/exercises" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] px-5 text-sm font-black hover:bg-[var(--soft-lime)]">
              Clear
            </Link>
          </div>
        </form>

        <div className="mt-9 flex items-center justify-between">
          <p className="text-sm font-black text-[var(--muted)]">
            {filteredExercises.length} exercise{filteredExercises.length === 1 ? "" : "s"}
          </p>
        </div>

        {filteredExercises.length > 0 ? (
          <div className="mt-6 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {filteredExercises.map((exercise) => (
              <Link
                key={exercise.id}
                href={`/app/exercises/${exercise.slug}`}
                className="group rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">{normalizeLabel(exercise.category)}</p>
                    <h2 className="mt-2 text-2xl font-black group-hover:underline">{exercise.name}</h2>
                  </div>
                  <span className="rounded-full bg-[var(--soft-lime)] px-3 py-1 text-xs font-black">Level {exercise.difficulty}</span>
                </div>
                <div className="mt-6 flex flex-wrap gap-3 text-xs font-black text-[var(--muted)]">
                  <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1">{formatEquipment(exercise.equipment)}</span>
                  <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1">{formatDuration(exercise.estimated_seconds)}</span>
                  {exercise.impact_level === "low" ? <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1">No-jump friendly</span> : null}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <section className="mt-4 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-2xl font-black">No matches yet.</h2>
            <p className="mt-3 text-[var(--muted)]">Try clearing one filter or searching by a shorter name.</p>
          </section>
        )}
      </div>
    </main>
  );
}
