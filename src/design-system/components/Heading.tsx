import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

/*
 * Headings are set in Newsreader. Larger sizes use lighter weights and
 * tighter tracking, as display type is drawn to be read big.
 */
const levels = {
  display: "text-display font-regular tracking-display",
  1: "text-4xl font-regular tracking-display",
  2: "text-3xl font-medium tracking-heading",
  3: "text-2xl font-medium tracking-heading",
  4: "text-xl font-semibold",
} as const;

type Level = keyof typeof levels;

type HeadingProps = {
  level: Level;
  as?: "h1" | "h2" | "h3" | "h4" | "p";
  className?: string;
  children: ReactNode;
  id?: string;
};

export function Heading({ level, as, className, children, id }: HeadingProps) {
  const Tag = as ?? (level === "display" ? "h1" : (`h${level}` as const));
  return (
    <Tag id={id} className={cx("font-serif text-ink", levels[level], className)}>
      {children}
    </Tag>
  );
}
