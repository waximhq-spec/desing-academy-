/**
 * The content check: enforces the lesson structure and the Lesson Quality
 * Standard (docs/CURRICULUM.md §4) on every lesson. Pure functions — the
 * script in scripts/check-content.ts supplies files and registries.
 *
 * It checks STRUCTURE (sections, counts, links, schemas). It cannot check
 * whether a claim is true: that is the learner's review against references.
 */
import type { ZodType } from "zod";
import {
  claimTypes,
  labsSchema,
  lessonMetaSchema,
  quizSchema,
  sections,
  skillsSchema,
  subjectDetailSchema,
  subjectListSchema,
  termsSchema,
  type LessonMeta,
  type Quiz,
} from "./schemas";

export type Issue = { file: string; line?: number; rule: string; message: string };

// ------------------------------------------------------------------ MDX tree helpers

type Attr = { type: string; name?: string; value?: unknown };
type MdNode = {
  type: string;
  name?: string | null;
  depth?: number;
  attributes?: Attr[];
  children?: MdNode[];
  position?: { start: { line: number } };
};

// @mdx-js/mdx and vfile are ESM-only; a dynamic import loads them from both
// ESM (Next.js, Vitest) and CommonJS (the tsx-run script) callers.
const mdx = () => import("@mdx-js/mdx");
const vfile = () => import("vfile");

function walk(node: MdNode, visit: (n: MdNode) => void) {
  visit(node);
  node.children?.forEach((c) => walk(c, visit));
}

function findAll(node: MdNode, predicate: (n: MdNode) => boolean): MdNode[] {
  const out: MdNode[] = [];
  node.children?.forEach((c) => walk(c, (n) => predicate(n) && out.push(n)));
  return out;
}

const isJsx = (n: MdNode) => n.type === "mdxJsxFlowElement" || n.type === "mdxJsxTextElement";
const named = (name: string) => (n: MdNode) => isJsx(n) && n.name === name;
const line = (n: MdNode) => n.position?.start.line;

/** A string attribute value; `undefined` if absent, `null` if not a plain string. */
function attr(node: MdNode, name: string): string | null | undefined {
  const a = node.attributes?.find((x) => x.type === "mdxJsxAttribute" && x.name === name);
  if (!a) return undefined;
  return typeof a.value === "string" ? a.value : null;
}

// ------------------------------------------------------------------ component rules

const sectionNames: string[] = sections.map((s) => s.component);

/** Which components each section may contain (docs/milestones/M2_PLAN.md §5). */
const allowedIn: Record<string, string[]> = {
  Concept: ["Term", "Claim"],
  Explanation: ["Term", "Claim", "Figure", "Note"],
  Examples: ["Specimen", "Compare", "Term", "Claim"],
  InPractice: ["Scenario", "Claim", "Term"],
  CommonMistakes: ["Mistake", "Term"],
  TryIt: ["LabSlot", "Term", "InteractiveSpecimen"],
  Exercise: ["Brief", "Criterion", "Term"],
  Assessment: [],
  Takeaways: ["Takeaway", "Term"],
};

export type LessonContext = {
  file: string;
  meta: LessonMeta | null;
  figureIds: Set<string>;
  termIds: Set<string>;
  labIds: Set<string>;
};

/** Structural checks on one lesson's MDX source. */
export async function checkLessonSource(source: string, ctx: LessonContext): Promise<Issue[]> {
  const issues: Issue[] = [];
  const add = (rule: string, message: string, node?: MdNode) =>
    issues.push({ file: ctx.file, line: node && line(node), rule, message });

  let root: MdNode;
  try {
    const [{ createProcessor }, { VFile }] = await Promise.all([mdx(), vfile()]);
    root = createProcessor().parse(new VFile({ value: source, path: ctx.file })) as unknown as MdNode;
  } catch (error) {
    const e = error as { line?: number; reason?: string; message?: string };
    return [{ file: ctx.file, line: e.line, rule: "mdx-syntax", message: e.reason ?? e.message ?? String(error) }];
  }

  // Rule 2 — exactly the nine sections, once each, in order, nothing outside them.
  const top = root.children ?? [];
  top.forEach((node) => {
    if (node.type === "mdxjsEsm")
      add("no-imports", "Lessons must not import or export; figures come from figures.tsx via the registry.", node);
    else if (!(node.type === "mdxJsxFlowElement" && node.name && sectionNames.includes(node.name)))
      add(
        "outside-section",
        `Content outside a section (${node.type}${node.name ? ` <${node.name}>` : ""}). Everything belongs inside one of the nine sections.`,
        node,
      );
  });
  const found = top
    .filter((n) => n.type === "mdxJsxFlowElement" && n.name && sectionNames.includes(n.name))
    .map((n) => n.name!);
  sectionNames.forEach((name) => {
    const count = found.filter((f) => f === name).length;
    if (count === 0) add("section-missing", `Missing section <${name}>.`);
    if (count > 1) add("section-duplicate", `<${name}> appears ${count} times; it must appear once.`);
  });
  const order = found.filter((name, i) => found.indexOf(name) === i);
  const expected = sectionNames.filter((n) => order.includes(n));
  if (order.join() !== expected.join())
    add("section-order", `Sections are out of order: ${order.join(" → ")}. Expected ${expected.join(" → ")}.`);

  // Rule 3 — only ### and #### headings.
  findAll(root, (n) => n.type === "heading" && n.depth !== 3 && n.depth !== 4).forEach((h) =>
    add(
      "heading-level",
      `Heading level ${h.depth} is not allowed; use ### or #### (section titles come from the section components).`,
      h,
    ),
  );

  // Components: known, in an allowed section, with valid attributes.
  const knownParts = new Set(Object.values(allowedIn).flat());
  for (const section of top.filter((n) => n.type === "mdxJsxFlowElement" && sectionNames.includes(n.name ?? ""))) {
    const sectionName = section.name!;
    findAll(section, isJsx).forEach((n) => {
      const name = n.name ?? "<fragment>";
      if (sectionNames.includes(name)) add("nested-section", `<${name}> cannot be nested inside <${sectionName}>.`, n);
      else if (!knownParts.has(name)) add("unknown-component", `Unknown component <${name}>.`, n);
      else if (!allowedIn[sectionName]!.includes(name))
        add("component-placement", `<${name}> is not allowed inside <${sectionName}>.`, n);
    });
  }
  findAll(root, isJsx).forEach((n) => {
    n.attributes?.forEach((a) => {
      if (a.type !== "mdxJsxAttribute" || typeof a.value !== "string")
        add("plain-attributes", `<${n.name}> attributes must be plain strings so they can be checked.`, n);
    });
  });

  // Rule 4 — Quality Standard minimums per section.
  const sectionNode = (name: string) => top.find((n) => n.name === name);
  const within = (name: string, component: string) => {
    const s = sectionNode(name);
    return s ? findAll(s, named(component)) : [];
  };

  const concept = sectionNode("Concept");
  if (concept) {
    const paragraphs = (concept.children ?? []).filter((c) => c.type === "paragraph").length;
    if (paragraphs < 1 || paragraphs > 3)
      add("concept-length", `Concept needs 1–3 paragraphs (found ${paragraphs}).`, concept);
    if (findAll(concept, (n) => n.type === "heading").length)
      add("concept-headings", "Concept has no sub-headings.", concept);
  }
  const explanation = sectionNode("Explanation");
  if (explanation) {
    const subs = findAll(explanation, (n) => n.type === "heading" && n.depth === 3).length;
    if (subs < 2)
      add("explanation-depth", `Explanation needs at least 2 ### sub-sections (found ${subs}).`, explanation);
  }
  const specimens = within("Examples", "Specimen").length;
  const compares = within("Examples", "Compare").length;
  if (specimens + compares < 4)
    add(
      "examples-count",
      `Examples needs at least 4 specimens including comparisons (found ${specimens + compares}).`,
      sectionNode("Examples"),
    );
  if (compares < 2)
    add("examples-compare", `Examples needs at least 2 <Compare> (found ${compares}).`, sectionNode("Examples"));
  within("Examples", "Compare").forEach((c) => {
    if (!findAll(c, (n) => n.type === "paragraph").length)
      add("compare-explanation", "<Compare> must explain the difference in a paragraph.", c);
  });

  const requireAttrs = (nodes: MdNode[], names: string[]) =>
    nodes.forEach((n) =>
      names.forEach((a) => !attr(n, a) && add("required-attribute", `<${n.name}> needs a ${a}="…".`, n)),
    );

  const scenarios = within("InPractice", "Scenario");
  if (scenarios.length < 2)
    add(
      "in-practice-count",
      `In practice needs at least 2 <Scenario> (found ${scenarios.length}).`,
      sectionNode("InPractice"),
    );
  requireAttrs(scenarios, ["title", "context", "decision"]);

  const mistakes = within("CommonMistakes", "Mistake");
  if (mistakes.length < 4)
    add(
      "mistakes-count",
      `Common mistakes needs at least 4 <Mistake> (found ${mistakes.length}).`,
      sectionNode("CommonMistakes"),
    );
  requireAttrs(mistakes, ["title", "why", "fix"]);

  const tryIt = sectionNode("TryIt");
  if (tryIt) {
    const slots = within("TryIt", "LabSlot");
    const notApplicable = attr(tryIt, "notApplicable");
    if (!slots.length && !notApplicable) add("try-it", 'Try it needs a <LabSlot> or notApplicable="reason".', tryIt);
    if (slots.length > 1) add("try-it", "Try it takes one <LabSlot>.", tryIt);
    slots.forEach((slot) => {
      const lab = attr(slot, "lab");
      const preset = attr(slot, "preset");
      if (!lab || !ctx.labIds.has(lab)) add("unknown-lab", `Unknown lab "${lab}".`, slot);
      if (ctx.meta && (ctx.meta.lab?.id !== lab || ctx.meta.lab?.preset !== preset))
        add("lab-mismatch", `<LabSlot lab="${lab}" preset="${preset}"> does not match meta.json lab.`, slot);
    });
  }

  const briefs = within("Exercise", "Brief");
  if (briefs.length !== 1)
    add("exercise-brief", `Exercise needs exactly one <Brief> (found ${briefs.length}).`, sectionNode("Exercise"));
  requireAttrs(briefs, ["objective", "deliverable"]);
  briefs.forEach((b) => {
    const criteria = findAll(b, named("Criterion")).length;
    if (criteria < 3) add("exercise-criteria", `<Brief> needs at least 3 <Criterion> (found ${criteria}).`, b);
  });

  const assessment = sectionNode("Assessment");
  if (assessment && (assessment.children ?? []).length)
    add("assessment-empty", "<Assessment /> is filled from quiz.json and takes no content.", assessment);

  const takeaways = within("Takeaways", "Takeaway");
  if (takeaways.length < 5 || takeaways.length > 8)
    add("takeaways-count", `Key takeaways needs 5–8 <Takeaway> (found ${takeaways.length}).`, sectionNode("Takeaways"));

  // Claim types wherever they appear.
  findAll(root, (n) => isJsx(n) && (n.name === "Claim" || n.name === "Takeaway")).forEach((n) => {
    const key = n.name === "Claim" ? "type" : "claim";
    const value = attr(n, key);
    if (!value || !(claimTypes as readonly string[]).includes(value))
      add("claim-type", `<${n.name}> needs ${key}="principle|convention|preference".`, n);
  });

  // Typography: prose uses typographic quotes and apostrophes (“ ” ‘ ’), never straight ones.
  findAll(root, (n) => n.type === "text").forEach((n) => {
    const value = (n as MdNode & { value?: string }).value ?? "";
    if (/["']/.test(value))
      add(
        "typographic-quotes",
        `Use typographic quotes and apostrophes (“ ” ’) instead of straight ones: “${value.trim().slice(0, 60)}”.`,
        n,
      );
  });
  findAll(root, isJsx).forEach((n) =>
    n.attributes?.forEach((a) => {
      if (typeof a.value === "string" && /["']/.test(a.value))
        add("typographic-quotes", `<${n.name} ${a.name}> uses straight quotes; use “ ” ’.`, n);
    }),
  );

  // Rule 5 — references resolve.
  findAll(root, named("Term")).forEach((n) => {
    const id = attr(n, "id");
    if (!id || !ctx.termIds.has(id)) add("unknown-term", `<Term id="${id}"> is not in Reference.`, n);
  });
  findAll(root, (n) => isJsx(n) && (n.name === "Specimen" || n.name === "Figure")).forEach((n) => {
    const id = attr(n, "id");
    if (!id || !ctx.figureIds.has(id))
      add("unknown-figure", `<${n.name} id="${id}"> is not exported by figures.tsx.`, n);
    if (!attr(n, "caption")) add("required-attribute", `<${n.name}> needs a caption="…".`, n);
  });
  findAll(root, named("Compare")).forEach((n) => {
    for (const side of ["weaker", "stronger"]) {
      const id = attr(n, side);
      if (!id || !ctx.figureIds.has(id))
        add("unknown-figure", `<Compare ${side}="${id}"> is not exported by figures.tsx.`, n);
    }
  });

  return issues;
}

/** Rule 8 — the MDX compiles (catches expression and JSX errors the parser lets through). */
export async function checkCompiles(source: string, file: string): Promise<Issue[]> {
  try {
    const [{ compile }, { VFile }] = await Promise.all([mdx(), vfile()]);
    await compile(new VFile({ value: source, path: file }));
    return [];
  } catch (error) {
    const e = error as { line?: number; reason?: string; message?: string };
    return [{ file, line: e.line, rule: "mdx-compile", message: e.reason ?? e.message ?? String(error) }];
  }
}

// ------------------------------------------------------------------ data checks

function schemaIssues<T>(schema: ZodType<T>, data: unknown, file: string): { value: T | null; issues: Issue[] } {
  const result = schema.safeParse(data);
  if (result.success) return { value: result.data, issues: [] };
  return {
    value: null,
    issues: result.error.issues.map((i) => ({
      file,
      rule: "schema",
      message: `${i.path.join(".") || "(root)"}: ${i.message}`,
    })),
  };
}

/** Every string in a JSON document that contains a straight quote or apostrophe. */
export function straightQuotes(data: unknown, file: string, path = ""): Issue[] {
  if (typeof data === "string")
    return /["']/.test(data)
      ? [
          {
            file,
            rule: "typographic-quotes",
            message: `${path || "(root)"}: use “ ” ’ instead of straight quotes: “${data.slice(0, 60)}”.`,
          },
        ]
      : [];
  if (Array.isArray(data)) return data.flatMap((v, i) => straightQuotes(v, file, `${path}[${i}]`));
  if (data && typeof data === "object")
    return Object.entries(data).flatMap(([k, v]) => straightQuotes(v, file, path ? `${path}.${k}` : k));
  return [];
}

export type LessonData = { dir: string; meta: unknown; quiz: unknown; figureIds: Set<string> };

export type SetData = {
  name: string;
  curriculum: boolean;
  subjects: unknown | null;
  details: Record<string, unknown>;
  skills: unknown;
  terms: unknown;
  labs: unknown;
  lessons: LessonData[];
};

export type CheckedSet = {
  issues: Issue[];
  metas: Map<string, LessonMeta>;
  termIds: Set<string>;
  labIds: Set<string>;
};

/** Rules 1, 5, 6 and 7 for a whole content set. Paths in messages are relative to /content. */
export function checkSetData(set: SetData): CheckedSet {
  const issues: Issue[] = [];
  const skills = schemaIssues(skillsSchema, set.skills, `${set.name}: skills.json`);
  const terms = schemaIssues(termsSchema, set.terms, `${set.name}: terms.json`);
  const labs = schemaIssues(labsSchema, set.labs, "labs.json");
  issues.push(...skills.issues, ...terms.issues, ...labs.issues);
  issues.push(
    ...straightQuotes(set.skills, `${set.name}: skills.json`),
    ...straightQuotes(set.terms, `${set.name}: terms.json`),
    ...straightQuotes(set.labs, "labs.json"),
    ...straightQuotes(set.subjects, "curriculum/subjects.json"),
    ...Object.entries(set.details).flatMap(([id, d]) => straightQuotes(d, `curriculum/${id}/subject.json`)),
    ...set.lessons.flatMap((l) => [
      ...straightQuotes(l.meta, `${l.dir}/meta.json`),
      ...straightQuotes(l.quiz, `${l.dir}/quiz.json`),
    ]),
  );

  const skillIds = new Set((skills.value ?? []).map((s) => s.id));
  const termIds = new Set((terms.value ?? []).map((t) => t.id));
  const labIds = new Set((labs.value ?? []).map((l) => l.id));
  const metas = new Map<string, LessonMeta>();
  const quizzes = new Map<string, Quiz>();

  for (const lesson of set.lessons) {
    const m = schemaIssues(lessonMetaSchema, lesson.meta, `${lesson.dir}/meta.json`);
    const q = schemaIssues(quizSchema, lesson.quiz, `${lesson.dir}/quiz.json`);
    issues.push(...m.issues, ...q.issues);
    if (m.value) {
      metas.set(m.value.id, m.value);
      const folder = lesson.dir.split("/").at(-1);
      if (folder !== m.value.slug)
        issues.push({
          file: `${lesson.dir}/meta.json`,
          rule: "slug",
          message: `slug "${m.value.slug}" must equal the folder name "${folder}".`,
        });
      if (set.curriculum) {
        const [, subject, module] = lesson.dir.split("/");
        if (m.value.id !== `${subject}.${module}.${m.value.slug}`)
          issues.push({
            file: `${lesson.dir}/meta.json`,
            rule: "id",
            message: `id must be "${subject}.${module}.${m.value.slug}".`,
          });
      }
    }
    if (q.value) {
      quizzes.set(lesson.dir, q.value);
      q.value.questions.forEach((question) => {
        if (question.type === "visual-choice")
          question.options.forEach((o) => {
            if (!lesson.figureIds.has(o.figure))
              issues.push({
                file: `${lesson.dir}/quiz.json`,
                rule: "unknown-figure",
                message: `Question "${question.id}" uses figure "${o.figure}", not exported by figures.tsx.`,
              });
          });
      });
    }
  }

  for (const meta of metas.values()) {
    const file = `lesson ${meta.id}`;
    meta.skills.forEach(
      (s) => !skillIds.has(s) && issues.push({ file, rule: "unknown-skill", message: `Unknown skill "${s}".` }),
    );
    meta.prerequisites.forEach(
      (p) =>
        !metas.has(p) && issues.push({ file, rule: "unknown-prerequisite", message: `Unknown prerequisite "${p}".` }),
    );
    if (meta.lab && !labIds.has(meta.lab.id))
      issues.push({ file, rule: "unknown-lab", message: `Unknown lab "${meta.lab.id}".` });
  }
  for (const t of terms.value ?? []) {
    t.seeAlso.forEach(
      (s) =>
        !termIds.has(s) &&
        issues.push({
          file: `${set.name}: terms.json`,
          rule: "unknown-term",
          message: `Term "${t.id}" sees also unknown "${s}".`,
        }),
    );
    if (t.introducedIn && !metas.has(t.introducedIn))
      issues.push({
        file: `${set.name}: terms.json`,
        rule: "unknown-lesson",
        message: `Term "${t.id}" is introduced in unknown lesson "${t.introducedIn}".`,
      });
  }

  if (set.curriculum) issues.push(...checkCurriculumStructure(set, metas));
  return { issues, metas, termIds, labIds };
}

/** Subjects, modules and lessons agree with each other and with the registered lessons. */
function checkCurriculumStructure(set: SetData, metas: Map<string, LessonMeta>): Issue[] {
  const issues: Issue[] = [];
  const list = schemaIssues(subjectListSchema, set.subjects, "curriculum/subjects.json");
  issues.push(...list.issues);
  const subjectIds = new Set((list.value ?? []).map((s) => s.id));
  (list.value ?? []).forEach((s, i) => {
    if (s.number !== i + 1)
      issues.push({
        file: "curriculum/subjects.json",
        rule: "subject-order",
        message: `"${s.id}" is listed at position ${i + 1} but numbered ${s.number}.`,
      });
    if (s.status === "active" && !set.details[s.id])
      issues.push({
        file: "curriculum/subjects.json",
        rule: "subject-detail",
        message: `Active subject "${s.id}" has no subject.json.`,
      });
  });

  const registered = new Map([...metas.values()].map((m) => [m.id, m]));
  const listed = new Set<string>();
  for (const [id, raw] of Object.entries(set.details)) {
    const file = `curriculum/${id}/subject.json`;
    const detail = schemaIssues(subjectDetailSchema, raw, file);
    issues.push(...detail.issues);
    if (!subjectIds.has(id))
      issues.push({ file, rule: "unknown-subject", message: `"${id}" is not in subjects.json.` });
    detail.value?.modules.forEach((module) =>
      module.lessons.forEach((l) => {
        const lessonId = `${id}.${module.id}.${l.slug}`;
        listed.add(lessonId);
        const meta = registered.get(lessonId);
        if (meta && l.plannedFor)
          issues.push({
            file,
            rule: "lesson-status",
            message: `"${lessonId}" is written but still marked plannedFor ${l.plannedFor}.`,
          });
        if (!meta && !l.plannedFor)
          issues.push({
            file,
            rule: "lesson-status",
            message: `"${lessonId}" is not written yet, so it needs plannedFor.`,
          });
        if (meta && meta.title !== l.title)
          issues.push({
            file,
            rule: "lesson-title",
            message: `"${lessonId}" is titled "${l.title}" here but "${meta.title}" in meta.json.`,
          });
      }),
    );
  }
  for (const id of registered.keys())
    if (!listed.has(id))
      issues.push({
        file: "content/registry.ts",
        rule: "lesson-unlisted",
        message: `"${id}" is registered but not listed in its subject.json.`,
      });
  return issues;
}

/** Rule 7 — every lesson folder on disk is registered, and every registered folder exists with its four files. */
export function checkRegistryMatchesFolders(
  registeredDirs: string[],
  foldersOnDisk: string[],
  filesIn: (dir: string) => string[],
): Issue[] {
  const issues: Issue[] = [];
  for (const dir of foldersOnDisk)
    if (!registeredDirs.includes(dir))
      issues.push({ file: dir, rule: "unregistered", message: `Lesson folder "${dir}" is not in the registry.` });
  for (const dir of registeredDirs) {
    if (!foldersOnDisk.includes(dir)) {
      issues.push({
        file: "registry",
        rule: "missing-folder",
        message: `Registered lesson "${dir}" has no folder with lesson.mdx.`,
      });
      continue;
    }
    const files = filesIn(dir);
    for (const required of ["meta.json", "lesson.mdx", "quiz.json", "figures.tsx"])
      if (!files.includes(required)) issues.push({ file: dir, rule: "missing-file", message: `Missing ${required}.` });
  }
  return issues;
}
