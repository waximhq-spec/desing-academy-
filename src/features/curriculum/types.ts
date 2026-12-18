import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";

/** One written lesson, as listed in a registry. Raw JSON is validated when read. */
export type LessonEntry = {
  /** Folder of the lesson, relative to /content. */
  dir: string;
  meta: unknown;
  quiz: unknown;
  figures: Record<string, ComponentType>;
  load: () => Promise<{ default: ComponentType<MDXProps> }>;
};

/** A complete, self-consistent body of content: the curriculum, or a test fixture set. */
export type ContentSet = {
  name: string;
  /** Whether lesson folders must follow content/curriculum/<subject>/<module>/<lesson>. */
  curriculum: boolean;
  subjects: unknown | null;
  details: Record<string, unknown>;
  skills: unknown;
  terms: unknown;
  labs: unknown;
  /** Term links go to Reference pages only for the real curriculum. */
  termLinks: boolean;
  lessons: LessonEntry[];
};
