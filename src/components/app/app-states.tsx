import Link from "next/link";
import type { ReactNode } from "react";

type StateBlockProps = {
  action?: ReactNode;
  eyebrow?: string;
  message: string;
  title: string;
};

export function StateBlock({ action, eyebrow = "Status", message, title }: StateBlockProps) {
  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
      <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-black">{title}</h2>
      <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">{message}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </section>
  );
}

export function EmptyState({ message, title }: Pick<StateBlockProps, "message" | "title">) {
  return <StateBlock eyebrow="Nothing here yet" title={title} message={message} />;
}

export function ErrorState({ message, title }: Pick<StateBlockProps, "message" | "title">) {
  return <StateBlock eyebrow="Could not load" title={title} message={message} />;
}

export function LoadingState({ title = "Loading WTG" }: { title?: string }) {
  return (
    <section className="rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8" aria-live="polite" aria-busy="true">
      <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">Loading</p>
      <h2 className="mt-3 text-3xl font-black">{title}</h2>
      <div className="mt-6 grid gap-3">
        <div className="h-5 w-2/3 rounded-full bg-[var(--soft-lime)]" />
        <div className="h-5 w-1/2 rounded-full bg-[var(--soft-lime)]" />
        <div className="h-20 rounded-3xl bg-[var(--soft-lime)]" />
      </div>
    </section>
  );
}

export function SetupActionLink() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--lime)] px-5 text-sm font-black text-[var(--dark-button)] transition hover:bg-[#70c94d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
    >
      Back home
    </Link>
  );
}
