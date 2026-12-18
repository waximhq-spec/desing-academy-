import type { ElementType, ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

/** Spacing steps available to layout primitives (the token scale). */
export type Space = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24 | 32;

// Full class strings so Tailwind can see them.
const gap: Record<Space, string> = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
  8: "gap-8",
  12: "gap-12",
  16: "gap-16",
  24: "gap-24",
  32: "gap-32",
};

const rowGap: Record<Space, string> = {
  0: "gap-y-0",
  1: "gap-y-1",
  2: "gap-y-2",
  3: "gap-y-3",
  4: "gap-y-4",
  6: "gap-y-6",
  8: "gap-y-8",
  12: "gap-y-12",
  16: "gap-y-16",
  24: "gap-y-24",
  32: "gap-y-32",
};

type BoxProps = { as?: ElementType; className?: string; children: ReactNode; id?: string };

/** Vertical rhythm: children stacked with one spacing step between them. */
export function Stack({ as: Tag = "div", space = 4, className, children, id }: BoxProps & { space?: Space }) {
  return (
    <Tag id={id} className={cx("flex flex-col", gap[space], className)}>
      {children}
    </Tag>
  );
}

/** A wrapping row of items with even spacing. */
export function Cluster({
  as: Tag = "div",
  space = 3,
  align = "center",
  className,
  children,
  id,
}: BoxProps & { space?: Space; align?: "start" | "center" | "baseline" | "end" }) {
  const alignment = { start: "items-start", center: "items-center", baseline: "items-baseline", end: "items-end" }[
    align
  ];
  return (
    <Tag id={id} className={cx("flex flex-wrap", alignment, gap[space], className)}>
      {children}
    </Tag>
  );
}

/** The page column grid: 4 / 8 / 12 columns with token gutters. Children set their own spans. */
export function Grid({ as: Tag = "div", rowSpace = 8, className, children, id }: BoxProps & { rowSpace?: Space }) {
  return (
    <Tag id={id} className={cx("page-grid", rowGap[rowSpace], className)}>
      {children}
    </Tag>
  );
}

/** A horizontal rule. Hairlines structure the page instead of boxes. */
export function Rule({
  weight = "hairline",
  className,
}: {
  weight?: "hairline" | "strong" | "accent";
  className?: string;
}) {
  const style = {
    hairline: "border-t border-rule",
    strong: "border-t border-ink",
    accent: "border-t-2 border-accent",
  }[weight];
  return <hr className={cx("m-0 w-full border-0", style, className)} />;
}
