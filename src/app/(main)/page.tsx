import { Heading, Link, Tag, Text } from "@/design-system/components";
import { site, subjects } from "@/strings/en";

const loop = [
  { step: "Understand", detail: "A lesson explains the principle and the reasoning behind it." },
  { step: "See", detail: "Specimens and labs show it working, and failing." },
  { step: "Do", detail: "An exercise asks you to apply it to real work." },
  { step: "Get feedback", detail: "Quizzes and critique test what you understood." },
  { step: "Track growth", detail: "Evidence builds into a record of your skills." },
] as const;

export default function HomePage() {
  return (
    <>
      <header className="page-container pt-12 md:pt-16">
        <div className="page-grid gap-y-8 border-b border-ink pb-12 md:pb-16">
          <div className="col-span-4 flex flex-col gap-6 md:col-span-8 lg:col-span-10">
            <Heading level="display">
              Learn why professional design works, <span className="italic">not only how to make it.</span>
            </Heading>
            <Text variant="lead" measure>
              {site.name} is a personal school of graphic design. It teaches typography, spacing, layout and colour from
              first principles, separates established principles from conventions and taste, and asks you to prove each
              idea in practice.
            </Text>
          </div>
        </div>
      </header>

      <section aria-labelledby="method-title" className="page-container pt-12 md:pt-16">
        <div className="page-grid gap-y-8">
          <div className="col-span-4 md:col-span-8 lg:col-span-3">
            <Heading level={2} id="method-title">
              The method
            </Heading>
          </div>
          <ol className="col-span-4 grid grid-cols-1 border-t border-ink md:col-span-8 md:grid-cols-5 lg:col-span-9">
            {loop.map((item, i) => (
              <li
                key={item.step}
                className="flex flex-col gap-2 border-b border-rule py-4 md:border-b-0 md:border-s md:px-4 md:py-6 md:first:border-s-0 md:first:ps-0"
              >
                <span className="font-mono text-xs text-ink-muted">
                  {i < loop.length - 1 ? `${item.step} →` : `${item.step} ↺`}
                </span>
                <span className="text-sm text-ink">{item.detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="course-title" className="page-container pt-16 md:pt-24">
        <div className="page-grid gap-y-8">
          <div className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:col-span-3">
            <Heading level={2} id="course-title">
              Course of study
            </Heading>
            <Text variant="small" tone="muted">
              Ten subjects, studied in order. Lessons begin with Typography Foundations. Curriculum navigation arrives
              in Milestone 2.
            </Text>
          </div>
          <ol className="col-span-4 md:col-span-8 lg:col-span-9">
            {subjects.map((subject, i) => (
              <li
                key={subject.name}
                className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-t border-rule py-4 first:border-ink last:border-b"
              >
                <span className="w-8 shrink-0 font-mono text-sm text-ink-muted tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 font-serif text-2xl tracking-heading text-ink">{subject.name}</span>
                {i === 0 ? (
                  <Tag tone="accent">Begins here</Tag>
                ) : (
                  <span className="text-sm text-ink-muted">{subject.note}</span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="status-title" className="page-container pt-16 md:pt-24">
        <div className="page-grid gap-y-6 border-t border-ink pt-8">
          <div className="col-span-4 md:col-span-8 lg:col-span-3">
            <Heading level={2} id="status-title">
              Where things stand
            </Heading>
          </div>
          <div className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:col-span-6">
            <Text measure>
              This is Milestone 1: the foundation. The school&rsquo;s own design system is built and can be inspected in
              full. Your dashboard, with progress and the next lesson, replaces this page in Milestone 2.
            </Text>
            <Text measure>
              <Link href="/system">Read the design system</Link>, or press{" "}
              <span className="font-mono text-sm">Shift + G</span> on any page to see the grid it is built on.
            </Text>
          </div>
        </div>
      </section>
    </>
  );
}
