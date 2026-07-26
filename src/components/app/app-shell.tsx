import Link from "next/link";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/auth-actions";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: ReactNode;
};

const navItems = [
  { href: "/app", label: "Today", symbol: "T" },
  { href: "/app/plans", label: "Plans", symbol: "P" },
  { href: "/app/exercises", label: "Exercises", symbol: "E" },
  { href: "/app/progress", label: "Progress", symbol: "G" },
  { href: "/app/settings", label: "Settings", symbol: "S" }
];

function NavItems({ compact = false }: { compact?: boolean }) {
  return (
    <>
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-black text-[var(--muted)] transition hover:bg-[var(--soft-lime)] hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]",
            compact && "flex-col justify-center gap-1 rounded-none px-2 text-xs"
          )}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--soft-lime)] text-xs text-[var(--ink)]" aria-hidden="true">
            {item.symbol}
          </span>
          <span>{item.label}</span>
        </Link>
      ))}
    </>
  );
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[var(--page)] text-[var(--ink)] md:grid md:grid-cols-[320px_1fr]">
      <aside className="sticky top-0 hidden h-screen border-r border-[var(--border)] bg-[var(--page)] px-8 py-8 md:flex md:flex-col">
        <div>
          <Link
            href="/app"
            className="inline-flex rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
            aria-label="WTG dashboard"
          >
            <Logo priority />
          </Link>
        </div>
        <nav className="mt-14 grid gap-5" aria-label="App navigation">
          <NavItems />
        </nav>
        <form action={signOutAction} className="mt-auto">
          <button
            type="submit"
            className="danger-action inline-flex min-h-11 w-full items-center justify-center rounded-full border px-5 text-sm font-black transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--danger)]"
          >
            Sign out
          </button>
        </form>
      </aside>
      <div className="min-w-0 pb-24 md:pb-0">
        <header className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--page)] px-4 py-4 sm:px-6 md:hidden">
          <Link
            href="/app"
            className="inline-flex rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
            aria-label="WTG dashboard"
          >
            <Logo priority />
          </Link>
        </header>
        {children}
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)] md:hidden" aria-label="Mobile app navigation">
        <NavItems compact />
      </nav>
    </div>
  );
}
