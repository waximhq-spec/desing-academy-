import type { MDXComponents } from "mdx/types";
import { elements, partComponents, sectionComponents } from "@/features/lesson";

/**
 * Required by @next/mdx. Maps Markdown elements and the lesson components every
 * lesson shares. Components that need one lesson's own data (Specimen, Compare,
 * Term, LabSlot, Assessment) are supplied per lesson by <LessonBody>.
 */
const components: MDXComponents = { ...elements, ...sectionComponents, ...partComponents };

export function useMDXComponents(): MDXComponents {
  return components;
}
