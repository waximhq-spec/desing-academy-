import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

export type ClaimType = "principle" | "convention" | "preference";

const tones = {
  neutral: "border-rule-strong text-ink",
  accent: "border-accent text-accent",
  positive: "border-positive text-positive",
  caution: "border-caution text-caution",
  critical: "border-critical text-critical",
} as const;

type TagProps = { tone?: keyof typeof tones; children: ReactNode; className?: string };

/** A small label for status or category. Never relies on colour alone. */
export function Tag({ tone = "neutral", children, className }: TagProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2 rounded-sm border bg-paper-raised px-2 py-1 text-xs font-medium whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const claimLabels: Record<ClaimType, string> = {
  principle: "Principle",
  convention: "Convention",
  preference: "Preference",
};

export const claimDescriptions: Record<ClaimType, string> = {
  principle: "Well established and broadly evidenced.",
  convention: "An industry norm that depends on context.",
  preference: "Taste, style or one school of thought.",
};

/**
 * Marks how certain a design claim is. The shape carries the meaning, so it
 * reads without colour: solid = principle, half = convention, open = preference.
 */
export function ClaimTag({ type }: { type: ClaimType }) {
  return (
    <Tag tone="neutral">
      <svg viewBox="0 0 8 8" width="8" height="8" aria-hidden="true" className="shrink-0 text-ink">
        {type === "principle" && <rect width="8" height="8" fill="currentColor" />}
        {type === "convention" && (
          <>
            <rect x="0.5" y="0.5" width="7" height="7" fill="none" stroke="currentColor" />
            <rect width="4" height="8" fill="currentColor" />
          </>
        )}
        {type === "preference" && <rect x="0.5" y="0.5" width="7" height="7" fill="none" stroke="currentColor" />}
      </svg>
      {claimLabels[type]}
    </Tag>
  );
}
