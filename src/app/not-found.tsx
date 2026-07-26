import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[var(--page)] px-4 py-16 text-[var(--ink)] sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 text-center sm:p-8">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Page not found</p>
        <h1 className="mt-4 text-4xl font-black">This WTG page is not here.</h1>
        <p className="mt-4 leading-7 text-[var(--muted)]">Head back home or open your dashboard if you are signed in.</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          >
            Go home
          </Link>
          <Link
            href="/app"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-sm font-black text-[var(--ink)] transition hover:border-[var(--lime)] hover:bg-[var(--soft-lime)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          >
            Open dashboard
          </Link>
        </div>
      </section>
    </main>
  );
}
