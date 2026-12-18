"use client";

import { useId, useState, type ReactNode } from "react";
import { Button, ClaimTag, type ClaimType } from "@/design-system/components";
import { lessonText as t } from "@/strings/en";
import { cx } from "@/lib/utils/cx";

export type SelfCheckOption = { id: string; label: string; figure?: ReactNode; correct: boolean };
export type SelfCheckQuestion = {
  id: string;
  prompt: string;
  statement?: string;
  options: SelfCheckOption[];
  explanation: string;
  claim: ClaimType;
};

/**
 * Self-check (decision D4): you choose, then reveal. Nothing is scored, kept
 * or sent anywhere; state lives only in this component until you leave.
 * M5's graded engine reads the same quiz.json.
 */
export function SelfCheck({ questions }: { questions: SelfCheckQuestion[] }) {
  return (
    <div className="flex flex-col gap-8">
      <p className="max-w-measure text-sm text-ink-muted">{t.selfCheckIntro}</p>
      <ol className="flex flex-col gap-12">
        {questions.map((q, i) => (
          <li key={q.id}>
            <SelfCheckItem question={q} number={i + 1} total={questions.length} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function SelfCheckItem({ question: q, number, total }: { question: SelfCheckQuestion; number: number; total: number }) {
  const id = useId();
  const [chosen, setChosen] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const correct = q.options.find((o) => o.correct)!;
  const visual = q.options.some((o) => o.figure);

  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0">
      <legend className="mb-4 flex flex-col gap-2 p-0">
        <span className="font-mono text-xs text-ink-muted">{t.question(number, total)}</span>
        <span className="max-w-measure text-lg text-ink">{q.prompt}</span>
        {q.statement && <span className="max-w-measure font-serif text-xl text-ink">“{q.statement}”</span>}
      </legend>

      <div className={cx(visual ? "grid grid-cols-1 gap-4 md:grid-cols-2" : "flex max-w-measure flex-col")}>
        {q.options.map((o) => {
          const isAnswer = revealed && o.correct;
          return (
            <label
              key={o.id}
              className={cx(
                "flex cursor-pointer gap-3 text-base text-ink",
                visual
                  ? "flex-col border border-rule bg-paper-raised p-4"
                  : "items-baseline border-t border-rule py-3 last:border-b",
                isAnswer && visual && "border-ink",
              )}
            >
              {o.figure && <span className="flex min-h-24 items-center">{o.figure}</span>}
              <span className="flex items-baseline gap-3">
                <input
                  type="radio"
                  name={id}
                  value={o.id}
                  checked={chosen === o.id}
                  onChange={() => setChosen(o.id)}
                  className="size-4 shrink-0 accent-ink"
                />
                <span>{o.label}</span>
                {isAnswer && <span className="font-mono text-xs text-ink">← {t.answerIs.replace(":", "")}</span>}
              </span>
            </label>
          );
        })}
      </div>

      <div>
        <Button
          variant="secondary"
          size="sm"
          aria-expanded={revealed}
          aria-controls={`${id}-answer`}
          onClick={() => setRevealed((r) => !r)}
        >
          {revealed ? t.hideAnswer : t.showAnswer}
        </Button>
      </div>

      <div
        id={`${id}-answer`}
        hidden={!revealed}
        className="flex max-w-measure flex-col gap-3 border-s-2 border-ink ps-4"
      >
        <p className="text-base text-ink">
          {chosen !== null && (
            <span className="font-semibold">{chosen === correct.id ? t.yourAnswerMatches : t.yourAnswerDiffers} </span>
          )}
          <span className="font-semibold">{t.answerIs}</span> {correct.label}
        </p>
        <p className="text-base text-ink">{q.explanation}</p>
        <div>
          <ClaimTag type={q.claim} />
        </div>
      </div>
    </fieldset>
  );
}
