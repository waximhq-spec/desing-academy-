/**
 * The curriculum registry: every piece of content the app can show, imported
 * statically so every page is prerendered at build time.
 *
 * To add a written lesson: create its folder, then add one entry to `lessons`.
 * `npm run check:content` fails if a folder and this list disagree.
 */
import type { ContentSet } from "@/features/curriculum/types";
import subjects from "./curriculum/subjects.json";
import typography from "./curriculum/typography/subject.json";
import skills from "./skills.json";
import terms from "./reference/terms.json";
import labs from "./labs.json";

export const curriculum: ContentSet = {
  name: "curriculum",
  curriculum: true,
  subjects,
  details: { typography },
  skills,
  terms,
  labs,
  termLinks: true,
  lessons: [
    // Lesson 1, "The Language of Type", is added in step 2d.
  ],
};
