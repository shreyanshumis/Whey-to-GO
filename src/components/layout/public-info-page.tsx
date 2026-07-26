import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

type PublicInfoPageProps = {
  children: ReactNode;
  eyebrow: string;
  title: string;
};

export function PublicInfoPage({ children, eyebrow, title }: PublicInfoPageProps) {
  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)]">
      <SiteHeader />
      <main className="px-4 py-14 sm:px-6 lg:px-8">
        <article className="mx-auto max-w-4xl rounded-[2rem] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
          <p className="text-sm font-black uppercase tracking-[0.12em] text-[var(--muted)]">{eyebrow}</p>
          <h1 className="mt-4 text-4xl font-black sm:text-5xl">{title}</h1>
          <div className="mt-8 space-y-8 text-base leading-7 text-[var(--muted)]">{children}</div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
