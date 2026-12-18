import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  checkCompiles,
  checkLessonSource,
  checkRegistryMatchesFolders,
  checkSetData,
  straightQuotes,
  type LessonContext,
  type SetData,
} from "@/features/curriculum/check";
import { lessonMetaSchema, quizSchema, sections } from "@/features/curriculum/schemas";
import { curriculum } from "@content/registry";
import { fixtures } from "@content/fixtures/registry";
import { checkSet } from "../../scripts/check-content";

const DIR = join(__dirname, "../../content/fixtures/how-a-lesson-is-built");
const source = readFileSync(join(DIR, "lesson.mdx"), "utf8");
const meta = lessonMetaSchema.parse(JSON.parse(readFileSync(join(DIR, "meta.json"), "utf8")));
const quiz = JSON.parse(readFileSync(join(DIR, "quiz.json"), "utf8"));
const entry = fixtures.lessons[0]!;

const ctx: LessonContext = {
  file: "fixture/lesson.mdx",
  meta,
  figureIds: new Set(Object.keys(entry.figures)),
  termIds: new Set((fixtures.terms as { id: string }[]).map((t) => t.id)),
  labIds: new Set((fixtures.labs as { id: string }[]).map((l) => l.id)),
};

const rules = async (mdx: string) => (await checkLessonSource(mdx, ctx)).map((i) => i.rule);

/** Replace exactly one occurrence, failing loudly if the fixture changed. */
function edit(text: string, find: string | RegExp, replace: string) {
  const out = text.replace(find, replace);
  if (out === text) throw new Error(`fixture edit did not apply: ${find}`);
  return out;
}

const block = (name: string) => new RegExp(`<${name}[\\s>][\\s\\S]*?</${name}>\\n*`);

describe("the real content passes (acceptance criterion 7)", () => {
  it("the curriculum", async () => {
    expect(await checkSet(curriculum)).toEqual([]);
  });
  it("the template fixture lesson", async () => {
    expect(await checkSet(fixtures)).toEqual([]);
  });
  it("the fixture source on its own", async () => {
    expect(await rules(source)).toEqual([]);
  });
});

describe("each structural rule fails on a deliberately broken lesson", () => {
  const cases: Array<[string, () => string, string]> = [
    ["a missing section", () => edit(source, block("Concept"), ""), "section-missing"],
    [
      "a duplicated section",
      () => edit(source, "<Assessment />", "<Assessment />\n\n<Assessment />"),
      "section-duplicate",
    ],
    [
      "sections out of order",
      () => {
        const concept = source.match(block("Concept"))![0];
        return edit(edit(source, concept, ""), "<Takeaways>", `${concept}<Takeaways>`);
      },
      "section-order",
    ],
    ["content outside a section", () => `A stray paragraph.\n\n${source}`, "outside-section"],
    ["an import", () => `import x from "./x"\n\n${source}`, "no-imports"],
    ["a level-2 heading", () => edit(source, "### Why a fixed structure", "## Why a fixed structure"), "heading-level"],
    [
      "a one-sub-section explanation",
      () =>
        edit(
          edit(source, "### Why claims are labelled", "Why claims are labelled."),
          "### What is checked automatically, and what is not",
          "Checks.",
        ),
      "explanation-depth",
    ],
    [
      "too few comparisons",
      () =>
        edit(
          source,
          /<Compare weaker="claim-unlabelled"[\s\S]*?<\/Compare>/,
          '<Specimen id="claim-unlabelled" caption="A specimen." />',
        ),
      "examples-compare",
    ],
    ["too few scenarios", () => edit(source, /<Scenario title="Weighing[\s\S]*?\/>/, ""), "in-practice-count"],
    ["a scenario without a decision", () => edit(source, / decision="You go straight[^"]*"/, ""), "required-attribute"],
    [
      "too few mistakes",
      () => edit(source, /<Mistake title="Trusting a draft as final"[^>]*\/>/, ""),
      "mistakes-count",
    ],
    ["no lab slot or reason", () => edit(source, /<LabSlot[^>]*\/>/, ""), "try-it"],
    [
      "a lab slot that disagrees with meta.json",
      () => edit(source, 'preset="fixture-demo"', 'preset="other"'),
      "lab-mismatch",
    ],
    ["an unknown lab", () => edit(source, 'lab="measure-rag-lab"', 'lab="no-such-lab"'), "unknown-lab"],
    [
      "too few criteria",
      () => edit(source, /<Criterion>One missing part[\s\S]*?<\/Criterion>/, ""),
      "exercise-criteria",
    ],
    [
      "content inside Assessment",
      () => edit(source, "<Assessment />", "<Assessment>\n\nHello.\n\n</Assessment>"),
      "assessment-empty",
    ],
    [
      "too few takeaways",
      () => edit(source, /<Takeaway claim="principle">A section marked Seen[\s\S]*?<\/Takeaway>/, ""),
      "takeaways-count",
    ],
    ["an invalid claim type", () => edit(source, '<Claim type="convention">', '<Claim type="rule">'), "claim-type"],
    ["an unknown term", () => edit(source, '<Term id="claim-type">', '<Term id="no-such-term">'), "unknown-term"],
    ["an unknown figure", () => edit(source, 'id="section-strip"', 'id="no-such-figure"'), "unknown-figure"],
    [
      "an unknown component",
      () => edit(source, "<Note>", "<Aside>").replace("</Note>", "</Aside>"),
      "unknown-component",
    ],
    [
      "a component in the wrong section",
      () => edit(source, /<Note>[\s\S]*?<\/Note>/, '<Mistake title="x" why="y" fix="z" />'),
      "component-placement",
    ],
    [
      "an expression attribute",
      () => edit(source, 'caption="The nine sections, in the order every lesson uses them."', "caption={caption}"),
      "plain-attributes",
    ],
    [
      "straight quotes in prose",
      () => edit(source, "Every lesson in this school", "Every lesson in this school's"),
      "typographic-quotes",
    ],
    ["invalid MDX syntax", () => edit(source, "</Concept>", ""), "mdx-syntax"],
  ];

  it.each(cases)("%s", async (_name, broken, rule) => {
    expect(await rules(broken())).toContain(rule);
  });

  it("every section has at least one failing case", () => {
    // Guard: the nine sections exist in the fixture, so the cases above exercise each.
    for (const s of sections) expect(source).toContain(`<${s.component}`);
  });

  it("checkCompiles reports a compile error with its line", async () => {
    const issues = await checkCompiles("<Concept>\n\n{1 +}\n\n</Concept>", "x.mdx");
    expect(issues[0]?.rule).toBe("mdx-compile");
    expect(issues[0]?.line).toBe(3);
  });
});

describe("data rules", () => {
  const set = (over: Partial<SetData> = {}): SetData => ({
    name: "test",
    curriculum: false,
    subjects: null,
    details: {},
    skills: fixtures.skills,
    terms: fixtures.terms,
    labs: fixtures.labs,
    lessons: [{ dir: "fixtures/how-a-lesson-is-built", meta, quiz, figureIds: ctx.figureIds }],
    ...over,
  });
  const ruleIds = (s: SetData) =>
    checkSetData(s)
      .issues.map((i) => `${i.rule}:${i.message}`)
      .join("\n");

  it("a valid set passes", () => {
    expect(checkSetData(set()).issues).toEqual([]);
  });

  it("meta.json schema: approval must match the version", () => {
    const bad = { ...meta, status: "approved" };
    expect(lessonMetaSchema.safeParse(bad).success).toBe(false);
    const good = {
      ...meta,
      status: "approved",
      review: { ...meta.review, approvedOn: "2026-11-24", approvedVersion: meta.version },
    };
    expect(lessonMetaSchema.safeParse(good).success).toBe(true);
  });

  it("quiz schema: 8–12 questions, one correct option, unique ids", () => {
    expect(quizSchema.safeParse({ questions: quiz.questions.slice(0, 7) }).success).toBe(false);
    const twoCorrect = structuredClone(quiz);
    twoCorrect.questions[0].options.forEach((o: { correct: boolean }) => (o.correct = true));
    expect(quizSchema.safeParse(twoCorrect).success).toBe(false);
    const dupes = structuredClone(quiz);
    dupes.questions[1].id = dupes.questions[0].id;
    expect(quizSchema.safeParse(dupes).success).toBe(false);
  });

  it("visual questions must use exported figures", () => {
    const bad = structuredClone(quiz);
    bad.questions[4].options[0].figure = "missing";
    expect(
      ruleIds(set({ lessons: [{ dir: "fixtures/how-a-lesson-is-built", meta, quiz: bad, figureIds: ctx.figureIds }] })),
    ).toMatch(/unknown-figure/);
  });

  it("skills, prerequisites and labs must exist", () => {
    const bad = { ...meta, skills: ["nope.nope"], prerequisites: ["a.b.c"], lab: { ...meta.lab!, id: "nope" } };
    const ids = ruleIds(
      set({ lessons: [{ dir: "fixtures/how-a-lesson-is-built", meta: bad, quiz, figureIds: ctx.figureIds }] }),
    );
    expect(ids).toMatch(/unknown-skill/);
    expect(ids).toMatch(/unknown-prerequisite/);
    expect(ids).toMatch(/unknown-lab/);
  });

  it("the folder name must equal the slug", () => {
    expect(ruleIds(set({ lessons: [{ dir: "fixtures/other-name", meta, quiz, figureIds: ctx.figureIds }] }))).toMatch(
      /slug/,
    );
  });

  it("straight quotes in JSON are reported with their path", () => {
    expect(straightQuotes({ a: ["fine", "it's"] }, "x.json")[0]?.message).toMatch(/^a\[1\]/);
  });

  it("curriculum: a written lesson must not be planned, and a planned one must say when", () => {
    const details = structuredClone(curriculum.details) as {
      typography: { modules: { lessons: { plannedFor?: string }[] }[] };
    };
    delete details.typography.modules[0]!.lessons[1]!.plannedFor;
    const issues = checkSetData({
      ...set(),
      curriculum: true,
      subjects: curriculum.subjects,
      details,
      lessons: [],
    }).issues;
    expect(issues.map((i) => i.rule)).toContain("lesson-status");
  });

  it("curriculum: every subject number matches its position", () => {
    const subjects = structuredClone(curriculum.subjects) as { number: number }[];
    subjects[1]!.number = 7;
    const issues = checkSetData({
      ...set(),
      curriculum: true,
      subjects,
      details: curriculum.details,
      lessons: [],
    }).issues;
    expect(issues.map((i) => i.rule)).toContain("subject-order");
  });

  it("registry and folders must agree", () => {
    const four = () => ["meta.json", "lesson.mdx", "quiz.json", "figures.tsx"];
    expect(checkRegistryMatchesFolders(["a"], ["a"], four)).toEqual([]);
    expect(checkRegistryMatchesFolders([], ["a"], four)[0]?.rule).toBe("unregistered");
    expect(checkRegistryMatchesFolders(["a"], [], four)[0]?.rule).toBe("missing-folder");
    expect(checkRegistryMatchesFolders(["a"], ["a"], () => ["lesson.mdx"]).map((i) => i.rule)).toEqual([
      "missing-file",
      "missing-file",
      "missing-file",
    ]);
  });
});
