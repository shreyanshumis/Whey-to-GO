import Link from "next/link";
import { z } from "zod";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { formatDuration, formatEquipment, jsonToStringArray, normalizeLabel } from "@/lib/exercise/exercise-library";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export const dynamic = "force-dynamic";

type ExerciseDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type ExerciseRow = Database["public"]["Tables"]["exercises"]["Row"];
type ExerciseAlternative = Pick<ExerciseRow, "name" | "slug">;

const paramsSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
});

function DetailList({ items, title }: { items: string[]; title: string }) {
  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-5">
      <h2 className="text-2xl font-black">{title}</h2>
      {items.length > 0 ? (
        <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm font-bold leading-6 text-[var(--muted)]">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm font-bold text-[var(--muted)]">Not listed yet.</p>
      )}
    </section>
  );
}

function AlternativeLink({ exercise, label }: { exercise: ExerciseAlternative | null; label: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4">
      <p className="text-sm font-black text-[var(--muted)]">{label}</p>
      {exercise ? (
        <Link href={`/app/exercises/${exercise.slug}`} className="mt-2 inline-flex font-black underline underline-offset-4 hover:text-[var(--muted)]">
          {exercise.name}
        </Link>
      ) : (
        <p className="mt-2 font-bold text-[var(--muted)]">Not listed</p>
      )}
    </div>
  );
}

export default async function ExerciseDetailPage({ params }: ExerciseDetailPageProps) {
  const parsedParams = paramsSchema.safeParse(await params);

  if (!parsedParams.success) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="Exercise link is not valid." message="Open an exercise from the library." />
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data: exercise, error } = await supabase
    .from("exercises")
    .select(
      "id, slug, name, category, body_focus, equipment, difficulty, impact_level, animation_key, instructions, common_mistakes, safety_notes, regression_slug, progression_slug, low_energy_slug, estimated_seconds, is_active, created_at, updated_at"
    )
    .eq("slug", parsedParams.data.slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="We could not load this exercise." message="Check your Supabase setup and try again." />
      </main>
    );
  }

  if (!exercise) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="Exercise not found." message="This movement may be inactive or unavailable." />
      </main>
    );
  }

  const alternativeSlugs = [exercise.regression_slug, exercise.progression_slug, exercise.low_energy_slug].filter((slug): slug is string => Boolean(slug));
  const { data: alternatives } =
    alternativeSlugs.length > 0
      ? await supabase.from("exercises").select("name, slug").in("slug", alternativeSlugs).eq("is_active", true)
      : { data: [] };
  const alternativesBySlug = new Map((alternatives ?? []).map((alternative) => [alternative.slug, alternative]));
  const easierAlternative = exercise.regression_slug ? alternativesBySlug.get(exercise.regression_slug) ?? null : null;
  const harderAlternative = exercise.progression_slug ? alternativesBySlug.get(exercise.progression_slug) ?? null : null;
  const lowEnergyAlternative = exercise.low_energy_slug ? alternativesBySlug.get(exercise.low_energy_slug) ?? null : null;
  const instructions = jsonToStringArray(exercise.instructions);
  const mistakes = jsonToStringArray(exercise.common_mistakes);
  const safetyNotes = jsonToStringArray(exercise.safety_notes);

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link href="/app/exercises" className="text-sm font-black text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">
          Back to exercise library
        </Link>

        <section className="mt-6">
          <div className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
            <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">{normalizeLabel(exercise.category)}</p>
            <h1 className="mt-3 text-4xl font-black sm:text-5xl">{exercise.name}</h1>
            <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">
              Focus: {exercise.body_focus.map((focus) => normalizeLabel(focus)).join(", ")}. Equipment: {formatEquipment(exercise.equipment)}.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 text-sm font-black text-[var(--muted)]">
              <span className="rounded-full bg-[var(--soft-lime)] px-4 py-2">Level {exercise.difficulty}</span>
              <span className="rounded-full border border-[var(--border)] px-4 py-2">{formatDuration(exercise.estimated_seconds)}</span>
              <span className="rounded-full border border-[var(--border)] px-4 py-2">{formatEquipment(exercise.equipment)}</span>
              <span className="rounded-full border border-[var(--border)] px-4 py-2">{exercise.impact_level === "low" ? "No-jump friendly" : `${normalizeLabel(exercise.impact_level)} impact`}</span>
            </div>
            <button
              type="button"
              disabled
              className="mt-8 inline-flex min-h-11 cursor-not-allowed items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--muted)] opacity-70"
            >
              Add to custom workout - Coming later
            </button>
          </div>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-3">
          <AlternativeLink label="Easier alternative" exercise={easierAlternative} />
          <AlternativeLink label="Harder alternative" exercise={harderAlternative} />
          <AlternativeLink label="Low-energy alternative" exercise={lowEnergyAlternative} />
        </section>

        <section className="mt-6 grid gap-5 lg:grid-cols-3">
          <DetailList title="Step-by-step" items={instructions} />
          <DetailList title="Common mistakes" items={mistakes} />
          <DetailList title="General safety notes" items={safetyNotes} />
        </section>

        <section className="mt-6 rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5">
          <h2 className="text-2xl font-black">Safety reminder</h2>
          <p className="mt-3 max-w-3xl text-sm font-bold leading-6 text-[var(--muted)]">
            Stop if you feel sharp pain, dizziness, chest pain, or unusual shortness of breath. This website provides general fitness information, not medical advice.
          </p>
        </section>
      </div>
    </main>
  );
}
