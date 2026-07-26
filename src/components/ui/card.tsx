import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <article className={cn("rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6", className)} {...props}>
      {children}
    </article>
  );
}
