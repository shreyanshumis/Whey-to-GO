import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  className?: string;
}

export function Badge({ children, className }: BadgeProps) {
  return (
    <span className={cn("inline-flex min-h-8 items-center rounded-full border border-[var(--border)] bg-[var(--soft-lime)] px-3 text-xs font-black uppercase tracking-[0.12em] text-[var(--ink)]", className)}>
      {children}
    </span>
  );
}
