import { redirect } from "next/navigation";
import { EmptyState, ErrorState } from "@/components/app/app-states";
import { PlanSwitcher } from "@/components/plans/plan-switcher";
import { formatList } from "@/lib/app/format";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const audienceBySlug: Record<string, string> = {
  "start-moving-21-days": "Complete beginners who want a calm full-body routine.",
  "no-jump-cardio": "Beginners who want heart-rate work without jumping or noisy moves.",
  "mobility-reset": "Low-energy days, stiffness, recovery weeks, or returning after missed workouts."
};

export default async function PlansPage() {
  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: profile } = await supabase.from("profiles").select("onboarding_completed").eq("id", userId).maybeSingle();

  if (!profile?.onboarding_completed) {
    redirect("/app/onboarding");
  }

  const [{ data: programs, error: programsError }, { data: activeProgram }] = await Promise.all([
    supabase.from("programs").select("id, slug, title, description, equipment, days_per_week, estimated_minutes, level").eq("is_active", true).order("estimated_minutes"),
    supabase.from("user_programs").select("program_id").eq("user_id", userId).eq("status", "active").order("created_at", { ascending: false }).limit(1).maybeSingle()
  ]);

  if (programsError) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="Plans could not load." message="Check that the Supabase migrations and seed data have been applied." />
      </main>
    );
  }

  if (!programs?.length) {
    return (
      <main className="px-4 py-8 sm:px-6 lg:px-8">
        <EmptyState title="No plans are available yet." message="Apply `supabase/seed.sql` to load the three starter programs." />
      </main>
    );
  }

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Plans</p>
        <h1 className="mt-3 text-4xl font-black">Choose one active plan.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">
          Switching plans preserves your completed workout sessions. WTG archives the previous active plan before starting the new one.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {programs.map((program) => (
            <article key={program.id} className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-2xl font-black">{program.title}</h2>
                {activeProgram?.program_id === program.id ? <span className="rounded-full bg-[var(--soft-lime)] px-3 py-1 text-xs font-black">Active</span> : null}
              </div>
              <p className="mt-4 leading-7 text-[var(--muted)]">{program.description}</p>
              <dl className="mt-5 grid gap-3 text-sm">
                <div className="rounded-2xl bg-[var(--soft-lime)] p-3">
                  <dt className="font-black text-[var(--muted)]">Who it is for</dt>
                  <dd className="mt-1 font-bold">{audienceBySlug[program.slug] ?? "Beginners building a steady home routine."}</dd>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[var(--border)] bg-white p-3">
                    <dt className="font-black text-[var(--muted)]">Frequency</dt>
                    <dd className="mt-1 font-bold">{program.days_per_week} days/week</dd>
                  </div>
                  <div className="rounded-2xl border border-[var(--border)] bg-white p-3">
                    <dt className="font-black text-[var(--muted)]">Duration</dt>
                    <dd className="mt-1 font-bold">{program.estimated_minutes} min</dd>
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--border)] bg-white p-3">
                  <dt className="font-black text-[var(--muted)]">Equipment</dt>
                  <dd className="mt-1 font-bold">{formatList(program.equipment)}</dd>
                </div>
              </dl>
              <div className="mt-5">
                <PlanSwitcher activeProgramId={activeProgram?.program_id ?? null} programId={program.id} programTitle={program.title} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
