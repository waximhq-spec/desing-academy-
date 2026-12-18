/**
 * Content check (`npm run check:content`): validates every lesson, quiz,
 * subject, skill, term and lab against the schemas and the Lesson Quality
 * Standard. See src/features/curriculum/check.ts for the rules.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  checkCompiles,
  checkLessonSource,
  checkRegistryMatchesFolders,
  checkSetData,
  type Issue,
} from "../src/features/curriculum/check";
import type { ContentSet } from "../src/features/curriculum/types";
import { lessonMetaSchema } from "../src/features/curriculum/schemas";

const CONTENT = join(import.meta.dirname, "..", "content");

/** Lesson folders on disk: content/curriculum/<subject>/<module>/<lesson>/ containing lesson.mdx. */
function lessonFoldersOnDisk(): string[] {
  const root = join(CONTENT, "curriculum");
  const dirs = (path: string) => readdirSync(path).filter((name) => statSync(join(path, name)).isDirectory());
  return dirs(root).flatMap((subject) =>
    dirs(join(root, subject)).flatMap((module) =>
      dirs(join(root, subject, module))
        .filter((lesson) => existsSync(join(root, subject, module, lesson, "lesson.mdx")))
        .map((lesson) => `curriculum/${subject}/${module}/${lesson}`),
    ),
  );
}

export async function checkSet(set: ContentSet): Promise<Issue[]> {
  const checked = checkSetData({
    ...set,
    lessons: set.lessons.map((l) => ({
      dir: l.dir,
      meta: l.meta,
      quiz: l.quiz,
      figureIds: new Set(Object.keys(l.figures)),
    })),
  });
  const issues = [...checked.issues];

  for (const lesson of set.lessons) {
    const file = `${lesson.dir}/lesson.mdx`;
    const path = join(CONTENT, file);
    if (!existsSync(path)) continue; // reported by the registry check
    const source = readFileSync(path, "utf8");
    const meta = lessonMetaSchema.safeParse(lesson.meta);
    issues.push(
      ...(await checkLessonSource(source, {
        file,
        meta: meta.success ? meta.data : null,
        figureIds: new Set(Object.keys(lesson.figures)),
        termIds: checked.termIds,
        labIds: checked.labIds,
      })),
      ...(await checkCompiles(source, file)),
    );
  }

  if (set.curriculum) {
    issues.push(
      ...checkRegistryMatchesFolders(
        set.lessons.map((l) => l.dir),
        lessonFoldersOnDisk(),
        (dir) => readdirSync(join(CONTENT, dir)),
      ),
    );
  }
  return issues;
}

async function main() {
  const { curriculum } = await import("../content/registry");
  const { fixtures } = await import("../content/fixtures/registry");
  let total = 0;
  for (const set of [curriculum, fixtures]) {
    const issues = await checkSet(set);
    total += issues.length;
    for (const i of issues) console.error(`content/${i.file}${i.line ? `:${i.line}` : ""}  [${i.rule}] ${i.message}`);
    const lessons = set.lessons.length;
    if (!issues.length)
      console.log(`✓ Content check (${set.name}): ${lessons} lesson${lessons === 1 ? "" : "s"}, no issues.`);
  }
  if (total) {
    console.error(`\n✕ Content check failed: ${total} issue(s).`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.filename === process.argv[1]) void main();
