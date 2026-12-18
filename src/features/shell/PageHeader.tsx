import type { ReactNode } from "react";
import { Heading, Text } from "@/design-system/components";

/** The opening of every page: a display title, a lead paragraph, a closing rule. */
export function PageHeader({ title, lead, meta }: { title: string; lead: string; meta?: ReactNode }) {
  return (
    <header className="page-container pt-12 md:pt-16">
      <div className="page-grid gap-y-6 border-b border-ink pb-12">
        <div className="col-span-4 flex flex-col gap-6 md:col-span-8 lg:col-span-9">
          <Heading level="display">{title}</Heading>
          <Text variant="lead" measure>
            {lead}
          </Text>
        </div>
        {meta && <div className="col-span-4 md:col-span-8 lg:col-span-3 lg:self-end">{meta}</div>}
      </div>
    </header>
  );
}
