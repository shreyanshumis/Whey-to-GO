"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error, {
        tags: {
          route_area: "public"
        }
      });
    }
  }, [error]);

  return (
    <main className="min-h-screen bg-[var(--page)] px-4 py-16 text-[var(--ink)] sm:px-6 lg:px-8">
      <section className="mx-auto max-w-2xl rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 text-center sm:p-8">
        <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Something went wrong</p>
        <h1 className="mt-4 text-4xl font-black">WTG needs a quick retry.</h1>
        <p className="mt-4 leading-7 text-[var(--muted)]" role="alert">
          The page did not load correctly. Try again, and if it keeps happening, use the contact page after deployment support is configured.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
        >
          Try again
        </button>
      </section>
    </main>
  );
}
