import type { ContentSet, LessonEntry } from "@/features/curriculum/types";
import { readLesson } from "@/features/curriculum/content";
import { bindLessonComponents } from "./bound";

/**
 * Renders one lesson's nine sections: compiles nothing at runtime — the MDX was
 * compiled at build time by @next/mdx; this binds the lesson's own figures,
 * quiz, glossary and lab into the components the MDX uses.
 */
export async function LessonBody({ set, entry }: { set: ContentSet; entry: LessonEntry }) {
  const lesson = readLesson(set, entry);
  const { default: Content } = await entry.load();
  const bound = bindLessonComponents({
    meta: lesson.meta,
    quiz: lesson.quiz,
    figures: entry.figures,
    terms: lesson.terms,
    labs: lesson.labs,
    termLinks: set.termLinks,
  });
  return (
    <div className="flex flex-col gap-16" data-lesson={lesson.meta.id}>
      <Content components={bound} />
    </div>
  );
}
