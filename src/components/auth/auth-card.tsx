import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";

type AuthCardProps = {
  children: ReactNode;
  footer: ReactNode;
  subtitle: string;
  title: string;
};

export function AuthCard({ children, footer, subtitle, title }: AuthCardProps) {
  return (
    <main className="min-h-screen bg-[var(--page)] px-4 py-10 text-[var(--ink)] sm:px-6 lg:px-8">
      <section className="mx-auto max-w-md">
        <Link
          href="/"
          className="inline-flex rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
          aria-label="WTG Home Fitness home"
        >
          <Logo priority />
        </Link>
        <div className="mt-8 rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <h1 className="text-3xl font-black">{title}</h1>
          <p className="mt-3 leading-7 text-[var(--muted)]">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
        <div className="mt-6 text-center text-sm font-bold text-[var(--muted)]">{footer}</div>
      </section>
    </main>
  );
}
