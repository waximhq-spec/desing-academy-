import { notFound } from "next/navigation";
import { areas, comingSoon, type AreaId } from "@/strings/en";
import { Heading, Tag, Text } from "@/design-system/components";
import { PageHeader } from "./PageHeader";

/**
 * A designed placeholder for an area that a later milestone builds.
 * It states plainly what the area will do and when it arrives.
 */
export function ComingSoon({ areaId }: { areaId: AreaId }) {
  const area = areas.find((a) => a.id === areaId);
  if (!area || !area.milestone) notFound();

  return (
    <>
      <PageHeader
        title={area.title}
        lead={area.lead}
        meta={
          <dl className="flex flex-col gap-2 border-t border-rule pt-4 lg:border-t-0 lg:pt-0">
            <dt className="text-xs text-ink-muted">{comingSoon.arrivesLabel}</dt>
            <dd className="flex flex-wrap items-center gap-3">
              <Tag tone="accent">{area.milestone}</Tag>
              <span className="text-sm text-ink">{area.arrives}</span>
            </dd>
          </dl>
        }
      />
      <section className="page-container pt-12" aria-labelledby="includes-title">
        <div className="page-grid gap-y-6">
          <div className="col-span-4 md:col-span-3 lg:col-span-4">
            <Heading level={2} id="includes-title">
              {comingSoon.includesTitle}
            </Heading>
            <Text tone="muted" className="mt-3">
              {comingSoon.notYet}
            </Text>
          </div>
          <ol className="col-span-4 flex flex-col md:col-span-5 lg:col-span-7 lg:col-start-6">
            {area.includes?.map((item, i) => (
              <li key={item} className="flex gap-6 border-t border-rule py-4 last:border-b">
                <span className="w-6 shrink-0 font-mono text-sm text-ink-muted tabular-nums">{String(i + 1)}</span>
                <span className="text-base text-ink">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
