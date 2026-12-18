import type { Metadata } from "next";
import { fixtures } from "@content/fixtures/registry";
import { readLesson } from "@/features/curriculum/content";
import { LessonBody } from "@/features/lesson";
import { PageHeader } from "@/features/shell";
import { Heading, Link, Tag, Text } from "@/design-system/components";

export const metadata: Metadata = { title: "Lesson template" };

/**
 * The lesson template, rendered through the real pipeline with a test-fixture
 * lesson: the specimen of the lesson system, as /system is of the design system.
 */
export default function LessonTemplatePage() {
  const entry = fixtures.lessons[0]!;
  const { meta } = readLesson(fixtures, entry);
  return (
    <>
      <PageHeader
        title={meta.title}
        lead={meta.summary}
        meta={
          <div className="flex flex-col gap-3 border-t border-rule pt-4 lg:border-t-0 lg:pt-0">
            <div className="flex flex-wrap gap-2">
              <Tag tone="accent">Lesson template</Tag>
              <Tag>Test fixture</Tag>
            </div>
            <Text variant="small" tone="muted">
              Not part of the curriculum. <Link href="/system">Back to the design system</Link>
            </Text>
          </div>
        }
      />
      <div className="page-container pt-12">
        <div className="page-grid gap-y-12">
          <section
            aria-labelledby="objectives-title"
            className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:col-span-8 lg:col-start-3"
          >
            <Heading level={3} id="objectives-title">
              By the end of this lesson you can
            </Heading>
            <ol className="flex max-w-measure list-decimal flex-col gap-2 ps-6 text-base text-ink">
              {meta.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ol>
            <p className="font-mono text-xs text-ink-muted">
              About {meta.estimatedMinutes} minutes · {meta.level} · version {meta.version}
            </p>
          </section>
          <div className="col-span-4 md:col-span-8 lg:col-span-8 lg:col-start-3">
            <LessonBody set={fixtures} entry={entry} />
          </div>
        </div>
      </div>
    </>
  );
}
