import type { ReactNode } from "react";
import { Callout, ClaimTag, Heading, type ClaimType } from "@/design-system/components";
import { lessonText as t } from "@/strings/en";

/*
 * The parts authors place inside sections. Each has a fixed shape, so the
 * content check can count it and every lesson presents it the same way.
 */

export function Claim({ type, children }: { type: ClaimType; children?: ReactNode }) {
  return (
    <Callout variant="claim" claim={type}>
      {children}
    </Callout>
  );
}

export function Note({ children }: { children?: ReactNode }) {
  return <Callout variant="note">{children}</Callout>;
}

function Pair({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 md:flex-row md:gap-6">
      <dt className="shrink-0 text-sm font-semibold text-ink md:w-32">{label}</dt>
      <dd className="max-w-measure text-base text-ink">{children}</dd>
    </div>
  );
}

export function Scenario({
  title,
  context,
  decision,
  children,
}: {
  title: string;
  context: string;
  decision: string;
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-4 border-t border-rule pt-6">
      <Heading level={3}>{title}</Heading>
      <dl className="flex flex-col gap-3">
        <Pair label={t.situation}>{context}</Pair>
        <Pair label={t.decision}>{decision}</Pair>
      </dl>
      {children}
    </article>
  );
}

export function Mistake({ title, why, fix }: { title: string; why: string; fix: string }) {
  return (
    <article className="flex flex-col gap-4 border-t border-rule pt-6">
      <Heading level={3}>{title}</Heading>
      <dl className="flex flex-col gap-3">
        <Pair label={t.whyItHappens}>{why}</Pair>
        <Pair label={t.fix}>{fix}</Pair>
      </dl>
    </article>
  );
}

export function Brief({
  objective,
  deliverable,
  children,
}: {
  objective: string;
  deliverable: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <dl className="flex flex-col gap-3">
        <Pair label={t.objective}>{objective}</Pair>
        <Pair label={t.deliverable}>{deliverable}</Pair>
      </dl>
      <div className="flex flex-col gap-3">
        <Heading level={3}>{t.criteria}</Heading>
        <ol className="flex max-w-measure flex-col">{children}</ol>
      </div>
    </div>
  );
}

export function Criterion({ children }: { children?: ReactNode }) {
  return (
    <li className="flex gap-4 border-t border-rule py-3 text-base text-ink last:border-b">
      <span aria-hidden="true" className="mt-2 block size-2 shrink-0 border border-ink" />
      <span>{children}</span>
    </li>
  );
}

export function Takeaway({ claim, children }: { claim: ClaimType; children?: ReactNode }) {
  return (
    <li className="flex flex-col gap-2 border-t border-rule py-4 last:border-b md:flex-row md:items-baseline md:gap-6">
      <span className="shrink-0 md:w-32">
        <ClaimTag type={claim} />
      </span>
      <span className="text-base text-ink">{children}</span>
    </li>
  );
}

export const partComponents = { Claim, Note, Scenario, Mistake, Brief, Criterion, Takeaway };
