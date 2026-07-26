import Link from "next/link";
import type { HTMLAttributeAnchorTarget, MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "dark";

interface BaseButtonProps {
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
}

type ButtonAsLinkProps = BaseButtonProps &
  {
    "aria-label"?: string;
    href: string;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
    rel?: string;
    target?: HTMLAttributeAnchorTarget;
  };

type ButtonAsButtonProps = BaseButtonProps &
  {
    "aria-label"?: string;
    disabled?: boolean;
    href?: never;
    onClick?: MouseEventHandler<HTMLButtonElement>;
    type?: "button" | "submit" | "reset";
  };

type ButtonProps = ButtonAsLinkProps | ButtonAsButtonProps;

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-[var(--lime)] text-[var(--dark-button)] hover:bg-[#70c94d]",
  secondary: "border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--lime)] hover:bg-[var(--soft-lime)]",
  dark: "bg-[var(--dark-button)] text-white hover:bg-[var(--dark-button-hover)]"
};

function isLinkButton(props: ButtonProps): props is ButtonAsLinkProps {
  return typeof props.href === "string";
}

export function Button(props: ButtonProps) {
  const { children, className, variant = "primary" } = props;
  const classes = cn(
    "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-black transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--lime)]",
    variantClasses[variant],
    className
  );

  if (isLinkButton(props)) {
    return (
      <Link
        href={props.href}
        className={classes}
        target={props.target}
        rel={props.rel}
        aria-label={props["aria-label"]}
        onClick={props.onClick}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      type={props.type ?? "button"}
      disabled={props.disabled}
      aria-label={props["aria-label"]}
      onClick={props.onClick}
    >
      {children}
    </button>
  );
}
