import { labsSchema, lessonMetaSchema, quizSchema, termsSchema } from "./schemas";
import type { ContentSet, LessonEntry } from "./types";

/**
 * Typed, validated access to a content set. Pages call these at build time, so
 * invalid content fails the build with the file and field named.
 */
function parse<T>(
  schema: {
    safeParse: (
      d: unknown,
    ) => { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } };
  },
  data: unknown,
  where: string,
): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const detail = result.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ");
  throw new Error(`Invalid content in ${where}: ${detail}`);
}

export function readLesson(set: ContentSet, entry: LessonEntry) {
  return {
    entry,
    meta: parse(lessonMetaSchema, entry.meta, `${entry.dir}/meta.json`),
    quiz: parse(quizSchema, entry.quiz, `${entry.dir}/quiz.json`),
    terms: parse(termsSchema, set.terms, `${set.name} terms`),
    labs: parse(labsSchema, set.labs, "labs.json"),
  };
}

export type ReadLesson = ReturnType<typeof readLesson>;
