import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";
import { ClaimTag, type ClaimType } from "./Tag";

const variants = {
  note: { rule: "border-ink", label: "Note" },
  claim: { rule: "border-accent", label: "" },
  caution: { rule: "border-caution", label: "Caution" },
} as const;

type CalloutProps = {
  variant?: keyof typeof variants;
  /** Required for `claim`: how certain the statement is. */
  claim?: ClaimType;
  title?: string;
  children: ReactNode;
  className?: string;
};

/**
 * Set-apart text marked by a rule in the margin, not a box.
 * note: an aside · claim: a design statement labelled by certainty · caution: a common mistake.
 */
export function Callout({ variant = "note", claim, title, children, className }: CalloutProps) {
  const v = variants[variant];
  return (
    <aside className={cx("flex flex-col gap-2 border-s-2 ps-4", v.rule, className)}>
      <div className="flex flex-wrap items-center gap-3">
        {variant === "claim" && claim ? (
          <ClaimTag type={claim} />
        ) : (
          <span className={cx("text-sm font-semibold", variant === "caution" ? "text-caution" : "text-ink")}>
            {v.label}
          </span>
        )}
        {title && <span className="text-sm font-semibold text-ink">{title}</span>}
      </div>
      <div className="max-w-measure text-base text-ink">{children}</div>
    </aside>
  );
}
