import type { ComponentType } from "react";
import { ClaimTag } from "@/design-system/components";
import { sections } from "@/features/curriculum/schemas";

/*
 * Original specimens for the template lesson. Every figure is drawn with the
 * school's own tokens and fonts, so it obeys the same rules as the interface.
 */

function SectionStrip() {
  return (
    <ol className="grid w-full grid-cols-3 border-t border-ink md:grid-cols-9">
      {sections.map((s, i) => (
        <li
          key={s.key}
          className="flex flex-col gap-1 border-b border-rule py-3 pe-2 md:border-b-0 md:border-s md:ps-2 md:first:border-s-0 md:first:ps-0"
        >
          <span className="font-mono text-xs text-ink-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <span className="text-xs font-medium text-ink">{s.title}</span>
        </li>
      ))}
    </ol>
  );
}

function ClaimMarks() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ClaimTag type="principle" />
      <ClaimTag type="convention" />
      <ClaimTag type="preference" />
    </div>
  );
}

const sample = {
  title: "Leading",
  sub: "Space between lines",
  body: "Leading is the distance from one baseline to the next.",
};

/** Weaker: levels separated by boxes and fills. */
function HierarchyBoxes() {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="rounded-sm border border-rule-strong bg-ink px-3 py-2 text-sm font-semibold text-paper">
        {sample.title}
      </div>
      <div className="rounded-sm border border-rule-strong bg-rule px-3 py-2 text-sm font-semibold text-ink">
        {sample.sub}
      </div>
      <div className="rounded-sm border border-rule-strong bg-paper-raised px-3 py-2 text-sm text-ink">
        {sample.body}
      </div>
    </div>
  );
}

/** Stronger: the same levels set by size, weight and space alone. */
function HierarchyType() {
  return (
    <div className="flex w-full flex-col">
      <span className="font-serif text-3xl tracking-heading text-ink">{sample.title}</span>
      <span className="mt-1 text-sm font-semibold text-ink">{sample.sub}</span>
      <span className="mt-3 text-sm text-ink">{sample.body}</span>
    </div>
  );
}

/** Weaker: a convention stated as a law. */
function ClaimUnlabelled() {
  return <p className="w-full text-base font-semibold text-ink">Body text must be 45–75 characters per line.</p>;
}

/** Stronger: the same statement, labelled and qualified. */
function ClaimLabelled() {
  return (
    <div className="flex w-full flex-col items-start gap-2 border-s-2 border-accent ps-4">
      <ClaimTag type="convention" />
      <p className="text-base text-ink">
        Body text is usually set at 45–75 characters per line; narrow columns and display text work differently.
      </p>
    </div>
  );
}

export const figures: Record<string, ComponentType> = {
  "section-strip": SectionStrip,
  "claim-marks": ClaimMarks,
  "hierarchy-boxes": HierarchyBoxes,
  "hierarchy-type": HierarchyType,
  "claim-unlabelled": ClaimUnlabelled,
  "claim-labelled": ClaimLabelled,
};
