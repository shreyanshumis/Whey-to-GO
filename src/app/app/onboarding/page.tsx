import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { requireVerifiedUserId } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const userId = await requireVerifiedUserId();
  const supabase = await createSupabaseServerClient();
  const { data: profile } = await supabase.from("profiles").select("onboarding_completed").eq("id", userId).maybeSingle();

  if (profile?.onboarding_completed) {
    redirect("/app");
  }

  return (
    <main className="px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-4xl">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Onboarding</p>
        <h1 className="mt-3 text-4xl font-black">Let’s set up your first plan.</h1>
        <p className="mt-4 max-w-2xl leading-7 text-[var(--muted)]">
          Five quick choices help WTG pick a beginner-safe starting point and a schedule that fits real life.
        </p>
        <OnboardingForm />
      </section>
    </main>
  );
}
