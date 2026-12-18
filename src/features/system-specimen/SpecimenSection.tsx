import type { ReactNode } from "react";
import { Heading, Text } from "@/design-system/components";

export const sections = [
  { id: "principles", title: "Principles" },
  { id: "typography", title: "Typography" },
  { id: "colour", title: "Colour" },
  { id: "spacing", title: "Spacing" },
  { id: "grid", title: "Grid" },
  { id: "components", title: "Components" },
  { id: "motion", title: "Motion" },
  { id: "accessibility", title: "Accessibility" },
] as const;

type SectionId = (typeof sections)[number]["id"];

/** One chapter of the specimen: title and introduction in the margin, the specimen in the body. */
export function SpecimenSection({ id, intro, children }: { id: SectionId; intro: ReactNode; children: ReactNode }) {
  const title = sections.find((s) => s.id === id)?.title ?? id;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="page-container scroll-mt-16 pt-16 md:pt-24">
      <div className="page-grid gap-y-8 border-t border-ink pt-8">
        <div className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:col-span-3">
          <Heading level={2} id={`${id}-title`}>
            {title}
          </Heading>
          <Text variant="small" tone="muted" className="max-w-measure">
            {intro}
          </Text>
        </div>
        <div className="col-span-4 flex min-w-0 flex-col gap-12 md:col-span-8 lg:col-span-9">{children}</div>
      </div>
    </section>
  );
}

/** A labelled sub-part of a section. */
export function Specimen({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Heading level={3}>{title}</Heading>
        {note && (
          <Text variant="small" tone="muted" measure>
            {note}
          </Text>
        )}
      </div>
      {children}
    </div>
  );
}

/** Small caption under a specimen item, e.g. a state name. */
export function StateLabel({ children }: { children: ReactNode }) {
  return <span className="font-mono text-xs text-ink-muted">{children}</span>;
}

/** Guidance pair: when to use, when not to. */
export function Usage({ use, avoid }: { use: string; avoid: string }) {
  return (
    <dl className="flex max-w-measure flex-col gap-2 text-sm">
      <div className="flex flex-col gap-1 md:flex-row md:gap-6">
        <dt className="shrink-0 font-semibold text-ink md:w-24">Use for</dt>
        <dd className="text-ink">{use}</dd>
      </div>
      <div className="flex flex-col gap-1 md:flex-row md:gap-6">
        <dt className="shrink-0 font-semibold text-ink md:w-24">Avoid for</dt>
        <dd className="text-ink-muted">{avoid}</dd>
      </div>
    </dl>
  );
}
