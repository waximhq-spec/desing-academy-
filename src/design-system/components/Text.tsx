import type { ElementType, ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

const variants = {
  body: "text-base",
  lead: "text-lg",
  small: "text-sm",
  caption: "text-xs",
  mono: "font-mono text-sm",
} as const;

export type TextVariant = keyof typeof variants;

type TextProps = {
  as?: ElementType;
  variant?: TextVariant;
  tone?: "default" | "muted";
  measure?: boolean;
  className?: string;
  children: ReactNode;
  id?: string;
};

/** Running text. `measure` limits the line length to the reading measure. */
export function Text({
  as: Tag = "p",
  variant = "body",
  tone = "default",
  measure,
  className,
  children,
  id,
}: TextProps) {
  return (
    <Tag
      id={id}
      className={cx(
        variants[variant],
        tone === "muted" ? "text-ink-muted" : "text-ink",
        measure && "max-w-measure",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** A keyboard key. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-block rounded-sm border border-rule-strong bg-paper-raised px-1 font-mono text-xs text-ink">
      {children}
    </kbd>
  );
}
