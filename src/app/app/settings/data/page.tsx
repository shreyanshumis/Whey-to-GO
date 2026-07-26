import Link from "next/link";
import { DataControls } from "@/components/settings/data-controls";
import { getDeploymentEnvStatus } from "@/lib/env";

export const dynamic = "force-dynamic";

export default function DataSettingsPage() {
  const envStatus = getDeploymentEnvStatus();

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/app/settings"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
        >
          Back to settings
        </Link>
        <p className="mt-8 text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Data controls</p>
        <h1 className="mt-3 text-4xl font-black">Export or delete your data.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">
          You can download a copy of your WTG account data or request permanent deletion. Account deletion cannot be undone.
        </p>
        {envStatus.issues.length > 0 ? (
          <section className="mt-6 rounded-[2rem] border border-[var(--border)] bg-[var(--soft-lime)] p-5">
            <h2 className="text-xl font-black">Environment check</h2>
            <p className="mt-2 text-sm font-bold leading-6 text-[var(--muted)]">
              Some deployment environment variables need attention before production. Data export still works when Supabase is connected.
            </p>
          </section>
        ) : null}
        <div className="mt-8">
          <DataControls deletionEnabled={envStatus.adminSupabaseConfigured} />
        </div>
      </div>
    </main>
  );
}
