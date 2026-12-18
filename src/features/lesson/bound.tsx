import NextLink from "next/link";
import type { ComponentType, ReactNode } from "react";
import { Tag } from "@/design-system/components";
import type { Lab, LessonMeta, Quiz, Term as TermData } from "@/features/curriculum/schemas";
import { lessonText as t } from "@/strings/en";
import { cx } from "@/lib/utils/cx";
import { AssessmentSection } from "./sections";
import { SelfCheck, type SelfCheckQuestion } from "./SelfCheck";

export type LessonBinding = {
  meta: LessonMeta;
  quiz: Quiz;
  figures: Record<string, ComponentType>;
  terms: TermData[];
  labs: Lab[];
  /** Link terms to their Reference pages (the curriculum) or not (fixtures). */
  termLinks: boolean;
};

const panel = "flex min-h-24 min-w-0 items-center overflow-x-auto border bg-paper-raised p-6";

/**
 * Components that need one lesson's own data (its figures, quiz, glossary and
 * lab). They are created per lesson on the server and handed to the MDX, so no
 * client-side context or registry lookups are needed.
 */
export function bindLessonComponents(b: LessonBinding) {
  const termMap = new Map(b.terms.map((term) => [term.id, term]));
  const labMap = new Map(b.labs.map((lab) => [lab.id, lab]));
  let termCount = 0;

  function figure(id: string): ReactNode {
    const Figure = b.figures[id];
    return Figure ? <Figure /> : <span className="text-sm text-critical">Missing figure “{id}”</span>;
  }

  function Specimen({ id, caption }: { id: string; caption: string }) {
    return (
      <figure className="m-0 flex flex-col gap-3">
        <div className={cx(panel, "border-rule")}>{figure(id)}</div>
        <figcaption className="max-w-measure text-sm text-ink-muted">{caption}</figcaption>
      </figure>
    );
  }

  function Compare({
    weaker,
    stronger,
    caption,
    children,
  }: {
    weaker: string;
    stronger: string;
    caption?: string;
    children?: ReactNode;
  }) {
    return (
      <figure className="m-0 flex flex-col gap-4">
        {caption && <figcaption className="max-w-measure text-sm font-semibold text-ink">{caption}</figcaption>}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(
            [
              [weaker, t.weaker, "border-rule", "neutral"],
              [stronger, t.stronger, "border-ink", "accent"],
            ] as const
          ).map(([id, label, border, tone]) => (
            <div key={label} className="flex min-w-0 flex-col gap-3">
              <div>
                <Tag tone={tone}>{label}</Tag>
              </div>
              <div className={cx(panel, border)}>{figure(id)}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-4">{children}</div>
      </figure>
    );
  }

  function Term({ id, children }: { id: string; children?: ReactNode }) {
    const term = termMap.get(id);
    if (!term) return <span>{children}</span>;
    const tipId = `term-${id}-${++termCount}`;
    const trigger =
      "underline decoration-rule-strong decoration-dotted decoration-1 underline-offset-4 transition-quiet is-hover:decoration-accent is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid";
    return (
      <span className="group relative">
        {b.termLinks ? (
          <NextLink href={`/reference/${id}`} aria-describedby={tipId} className={cx(trigger, "text-ink")}>
            {children}
          </NextLink>
        ) : (
          <span tabIndex={0} aria-describedby={tipId} className={trigger}>
            {children}
          </span>
        )}
        <span
          id={tipId}
          role="tooltip"
          className="absolute start-0 top-full z-(--z-overlay) mt-1 hidden w-max max-w-tip rounded-sm border border-rule-strong bg-paper-raised px-3 py-2 text-sm text-ink shadow-float group-hover:block group-focus-within:block"
        >
          <span className="font-semibold">{t.definitionOf(term.term)}</span> {term.short}
        </span>
      </span>
    );
  }

  function LabSlot({ lab: labId, preset }: { lab: string; preset: string }) {
    const lab = labMap.get(labId);
    return (
      <div className="flex flex-col gap-3 border border-dashed border-rule-strong p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-ink">{t.laboratory}</span>
          <Tag tone="accent">{t.arrivesIn(b.meta.lab?.arrives ?? lab?.arrives ?? "")}</Tag>
        </div>
        <p className="font-serif text-2xl tracking-heading text-ink">{lab?.name ?? labId}</p>
        {lab && <p className="max-w-measure text-base text-ink">{lab.purpose}</p>}
        <p className="font-mono text-xs text-ink-muted">
          {t.preset}: {preset}
        </p>
      </div>
    );
  }

  const questions: SelfCheckQuestion[] = b.quiz.questions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    statement: q.type === "true-false-why" ? q.statement : undefined,
    explanation: q.explanation,
    claim: q.claim,
    options:
      q.type === "single-choice"
        ? q.options.map((o) => ({ id: o.id, label: o.text, correct: o.correct }))
        : q.type === "visual-choice"
          ? q.options.map((o) => ({ id: o.id, label: o.label, correct: o.correct, figure: figure(o.figure) }))
          : [
              { id: "true", label: t.true, correct: q.answer },
              { id: "false", label: t.false, correct: !q.answer },
            ],
  }));

  function Assessment() {
    return (
      <AssessmentSection>
        <SelfCheck questions={questions} />
      </AssessmentSection>
    );
  }

  return { Specimen, Figure: Specimen, Compare, Term, LabSlot, Assessment };
}
