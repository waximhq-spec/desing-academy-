import type { Metadata } from "next";
import { PageHeader } from "@/features/shell";
import {
  AccessibilitySection,
  ColourSection,
  ComponentsSection,
  GridSection,
  MotionSection,
  PrinciplesSection,
  SpacingSection,
  TypographySection,
  sections,
} from "@/features/system-specimen";
import { Link, Tag } from "@/design-system/components";
import { areas } from "@/strings/en";

export const metadata: Metadata = { title: "Design system" };

const area = areas.find((a) => a.id === "system")!;

export default function SystemPage() {
  return (
    <>
      <PageHeader
        title={area.title}
        lead={area.lead}
        meta={
          <dl className="flex flex-col gap-2 border-t border-rule pt-4 lg:border-t-0 lg:pt-0">
            <dt className="text-xs text-ink-muted">Version</dt>
            <dd className="flex flex-wrap items-center gap-3">
              <Tag tone="accent">v1</Tag>
              <span className="text-sm text-ink">Printed Page · Milestone 1</span>
            </dd>
            <dd className="text-sm">
              <Link href="/system/lesson">See the lesson template</Link>
            </dd>
          </dl>
        }
      />
      <nav aria-label="On this page" className="sticky top-0 z-(--z-header) border-b border-rule bg-paper">
        <ul className="page-container flex gap-6 overflow-x-auto">
          {sections.map((s) => (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                className="block py-3 text-sm font-medium text-ink-muted transition-quiet is-hover:text-ink is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <PrinciplesSection />
      <TypographySection />
      <ColourSection />
      <SpacingSection />
      <GridSection />
      <ComponentsSection />
      <MotionSection />
      <AccessibilitySection />
    </>
  );
}
