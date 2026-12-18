/**
 * Test fixtures: content that exercises the lesson pipeline but is never part
 * of the curriculum. Shown only on /system/lesson and used by tests.
 */
import type { ContentSet } from "@/features/curriculum/types";
import labs from "../labs.json";
import skills from "./skills.json";
import terms from "./terms.json";
import meta from "./how-a-lesson-is-built/meta.json";
import quiz from "./how-a-lesson-is-built/quiz.json";
import { figures } from "./how-a-lesson-is-built/figures";

export const fixtures: ContentSet = {
  name: "fixtures",
  curriculum: false,
  subjects: null,
  details: {},
  skills,
  terms,
  labs,
  termLinks: false,
  lessons: [
    {
      dir: "fixtures/how-a-lesson-is-built",
      meta,
      quiz,
      figures,
      load: () => import("./how-a-lesson-is-built/lesson.mdx"),
    },
  ],
};
