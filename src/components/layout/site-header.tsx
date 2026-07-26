import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const navItems = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Plans", href: "/#plans" },
  { label: "Progress", href: "/#progress" },
  { label: "Get Started", href: "/sign-up" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--page)]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link
            className="rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
            href="/"
            aria-label="WTG Home Fitness home"
          >
            <Logo priority />
          </Link>
          <Button href="/sign-up" className="sm:hidden">
            Start
          </Button>
        </div>
        <nav aria-label="Primary navigation" className="flex flex-wrap justify-center gap-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="shrink-0 rounded-full px-4 py-2 text-sm font-bold text-[var(--muted)] transition hover:bg-[var(--soft-lime)] hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 sm:flex">
          <Button href="/sign-up">Start</Button>
        </div>
      </div>
    </header>
  );
}
