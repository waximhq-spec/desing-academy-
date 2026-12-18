import { z } from "zod";

/*
 * Content schemas. Every JSON file in /content is validated against these,
 * at build time (pages parse what they render) and by `npm run check:content`.
 */

export const claimTypes = ["principle", "convention", "preference"] as const;
export const claimTypeSchema = z.enum(claimTypes);

/** The nine sections, in teaching order. Keys are used in URLs (#concept) and progress records. */
export const sections = [
  { key: "concept", component: "Concept", title: "Concept" },
  { key: "explanation", component: "Explanation", title: "Explanation" },
  { key: "examples", component: "Examples", title: "Examples" },
  { key: "in-practice", component: "InPractice", title: "In practice" },
  { key: "common-mistakes", component: "CommonMistakes", title: "Common mistakes" },
  { key: "try-it", component: "TryIt", title: "Try it" },
  { key: "exercise", component: "Exercise", title: "Exercise" },
  { key: "assessment", component: "Assessment", title: "Check your understanding" },
  { key: "takeaways", component: "Takeaways", title: "Key takeaways" },
] as const;

export type SectionKey = (typeof sections)[number]["key"];
export const sectionKeys = sections.map((s) => s.key) as [SectionKey, ...SectionKey[]];
export const sectionKeySchema = z.enum(sectionKeys);

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words joined by hyphens");
const nonEmpty = z.string().trim().min(1);

// ---------------------------------------------------------------- subjects

export const subjectListSchema = z
  .array(
    z.object({
      id: slug,
      number: z.number().int().min(1).max(10),
      title: nonEmpty,
      summary: nonEmpty,
      status: z.enum(["active", "outline"]),
      topics: z.array(nonEmpty).min(1),
    }),
  )
  .length(10);

export type SubjectSummary = z.infer<typeof subjectListSchema>[number];

export const levels = ["foundation", "intermediate", "advanced"] as const;

export const subjectDetailSchema = z.object({
  id: slug,
  intro: nonEmpty,
  modules: z
    .array(
      z.object({
        id: slug,
        title: nonEmpty,
        level: z.enum(levels),
        summary: nonEmpty,
        status: z.enum(["active", "planned"]),
        plannedFor: z.string().optional(),
        lessons: z.array(
          z.object({
            slug,
            title: nonEmpty,
            /** Milestone that writes this lesson, while it is still planned. */
            plannedFor: z.string().optional(),
          }),
        ),
      }),
    )
    .min(1),
});

export type SubjectDetail = z.infer<typeof subjectDetailSchema>;

// ---------------------------------------------------------------- lessons

export const lessonStatuses = ["draft", "in-review", "approved"] as const;

export const lessonMetaSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+\.[a-z0-9-]+\.[a-z0-9-]+$/, "subject.module.lesson"),
    slug,
    title: nonEmpty,
    summary: nonEmpty,
    objectives: z.array(nonEmpty).min(3).max(7),
    level: z.enum(levels),
    estimatedMinutes: z.number().int().min(10).max(180),
    skills: z.array(nonEmpty).min(1),
    prerequisites: z.array(nonEmpty),
    lab: z.object({ id: slug, preset: slug, arrives: nonEmpty }).nullable(),
    references: z
      .array(
        z.object({
          author: nonEmpty,
          title: nonEmpty,
          edition: z.string().optional(),
          note: nonEmpty,
        }),
      )
      .min(1),
    status: z.enum(lessonStatuses),
    version: z.number().int().positive(),
    review: z.object({
      approvedOn: z.iso.date().nullable(),
      approvedVersion: z.number().int().positive().nullable(),
      notes: z.array(z.string()),
    }),
  })
  .refine((m) => m.id.endsWith(`.${m.slug}`), { message: "id must end with the slug", path: ["id"] })
  .refine(
    (m) => (m.status === "approved") === (m.review.approvedOn !== null && m.review.approvedVersion === m.version),
    {
      message:
        "an approved lesson needs approvedOn and approvedVersion equal to version; other statuses must not claim approval of this version",
      path: ["review"],
    },
  );

export type LessonMeta = z.infer<typeof lessonMetaSchema>;

// ---------------------------------------------------------------- quiz

const questionBase = {
  id: slug,
  prompt: nonEmpty,
  explanation: nonEmpty,
  claim: claimTypeSchema,
};

const choice = z.object({ id: slug, correct: z.boolean() });

export const questionSchema = z.discriminatedUnion("type", [
  z.object({
    ...questionBase,
    type: z.literal("single-choice"),
    options: z
      .array(choice.extend({ text: nonEmpty }))
      .min(2)
      .max(6),
  }),
  z.object({
    ...questionBase,
    type: z.literal("visual-choice"),
    /** `figure` is a specimen id exported by the lesson's figures.tsx. */
    options: z
      .array(choice.extend({ figure: slug, label: nonEmpty }))
      .min(2)
      .max(4),
  }),
  z.object({
    ...questionBase,
    type: z.literal("true-false-why"),
    statement: nonEmpty,
    answer: z.boolean(),
  }),
]);

export type Question = z.infer<typeof questionSchema>;

export const quizSchema = z.object({ questions: z.array(questionSchema).min(8).max(12) }).superRefine((quiz, ctx) => {
  quiz.questions.forEach((q, i) => {
    if (q.type !== "true-false-why" && q.options.filter((o) => o.correct).length !== 1) {
      ctx.addIssue({
        code: "custom",
        path: ["questions", i, "options"],
        message: "exactly one option must be correct",
      });
    }
  });
  const ids = quiz.questions.map((q) => q.id);
  if (new Set(ids).size !== ids.length)
    ctx.addIssue({ code: "custom", path: ["questions"], message: "question ids must be unique" });
});

export type Quiz = z.infer<typeof quizSchema>;

// ---------------------------------------------------------------- skills, terms, labs

export const skillsSchema = z.array(
  z.object({ id: z.string().regex(/^[a-z]+(\.[a-z0-9-]+)+$/), subject: slug, name: nonEmpty, description: nonEmpty }),
);

export const termsSchema = z.array(
  z.object({
    id: slug,
    term: nonEmpty,
    short: z.string().trim().min(1).max(140),
    definition: nonEmpty,
    seeAlso: z.array(slug),
    introducedIn: z.string().nullable(),
  }),
);

export type Term = z.infer<typeof termsSchema>[number];

export const labsSchema = z.array(
  z.object({ id: slug, name: nonEmpty, subject: slug, purpose: nonEmpty, arrives: nonEmpty }),
);

export type Lab = z.infer<typeof labsSchema>[number];
