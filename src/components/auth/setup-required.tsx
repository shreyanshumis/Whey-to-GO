import Link from "next/link";

export function SetupRequired() {
  return (
    <main className="min-h-screen bg-[var(--page)] px-4 py-16 text-[var(--ink)] sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Setup required</p>
        <h1 className="mt-4 text-3xl font-black">Supabase is not connected yet.</h1>
        <p className="mt-4 leading-7 text-[var(--muted)]">
          Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to `.env.local`, then restart the dev server.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
        >
          Back home
        </Link>
      </section>
    </main>
  );
}
