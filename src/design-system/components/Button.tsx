import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

const base =
  "inline-flex items-center justify-center gap-2 rounded-sm font-sans text-sm font-medium transition-quiet " +
  "is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid " +
  "disabled:cursor-not-allowed";

const variants = {
  primary:
    "bg-ink text-paper is-hover:bg-accent is-hover:text-on-accent is-active:translate-y-px " +
    "disabled:bg-rule disabled:text-ink-muted",
  secondary:
    "border border-ink text-ink is-hover:bg-ink is-hover:text-paper is-active:translate-y-px " +
    "disabled:border-rule-strong disabled:bg-transparent disabled:text-ink-muted",
  quiet:
    "text-ink underline decoration-rule-strong decoration-1 underline-offset-4 is-hover:decoration-accent " +
    "is-hover:decoration-2 disabled:text-ink-muted disabled:no-underline",
} as const;

const sizes = {
  md: "px-6 py-3",
  sm: "px-4 py-2",
} as const;

export type ButtonVariant = keyof typeof variants;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: keyof typeof sizes;
  children: ReactNode;
  /** Forces a visual state for the /system specimen: "hover", "focus", "active". */
  demoState?: string;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  demoState,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      data-state={demoState}
      className={cx(
        base,
        variants[variant],
        variant !== "quiet" && sizes[size],
        variant === "quiet" && "py-2",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
