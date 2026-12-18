import type { ReactNode } from "react";
import { Heading } from "@/design-system/components";
import { sections, type SectionKey } from "@/features/curriculum/schemas";

/**
 * One of the nine lesson sections. The heading, anchor and number come from
 * the section list, so every lesson reads the same way. `data-section` is
 * what progress tracking (step 2c) observes.
 */
function Section({ sectionKey, children }: { sectionKey: SectionKey; children: ReactNode }) {
  const index = sections.findIndex((s) => s.key === sectionKey);
  const { title } = sections[index]!;
  return (
    <section
      id={sectionKey}
      data-section={sectionKey}
      aria-labelledby={`${sectionKey}-title`}
      className="flex scroll-mt-16 flex-col gap-6 border-t border-ink pt-8"
    >
      <header className="flex items-baseline gap-4">
        <span className="w-8 shrink-0 font-mono text-xs text-ink-muted tabular-nums">
          {index + 1}/{sections.length}
        </span>
        <Heading level={2} id={`${sectionKey}-title`}>
          {title}
        </Heading>
      </header>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  );
}

type Children = { children?: ReactNode };

export const Concept = ({ children }: Children) => <Section sectionKey="concept">{children}</Section>;
export const Explanation = ({ children }: Children) => <Section sectionKey="explanation">{children}</Section>;
export const Examples = ({ children }: Children) => <Section sectionKey="examples">{children}</Section>;
export const InPractice = ({ children }: Children) => <Section sectionKey="in-practice">{children}</Section>;
export const CommonMistakes = ({ children }: Children) => <Section sectionKey="common-mistakes">{children}</Section>;
export const Exercise = ({ children }: Children) => <Section sectionKey="exercise">{children}</Section>;

export function TryIt({ children, notApplicable }: Children & { notApplicable?: string }) {
  return (
    <Section sectionKey="try-it">
      {notApplicable ? (
        <p className="max-w-measure text-base text-ink-muted">
          <span className="font-semibold text-ink">No interactive demonstration for this lesson. </span>
          {notApplicable}
        </p>
      ) : (
        children
      )}
    </Section>
  );
}

export function Takeaways({ children }: Children) {
  return (
    <Section sectionKey="takeaways">
      <ol className="flex max-w-measure flex-col">{children}</ol>
    </Section>
  );
}

/** Rendered with the lesson's quiz by the lesson view; see bound.tsx. */
export function AssessmentSection({ children }: Children) {
  return <Section sectionKey="assessment">{children}</Section>;
}

export const sectionComponents = {
  Concept,
  Explanation,
  Examples,
  InPractice,
  CommonMistakes,
  TryIt,
  Exercise,
  Takeaways,
};
