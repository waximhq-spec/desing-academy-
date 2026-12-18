# Milestone 2 — Learning Dashboard & Curriculum Navigation

Status: **🚧 APPROVED — IN PROGRESS** (explicit final approval by the learner, 24 Nov 2026). Step **2a ✅ complete**; next: **2b**.
Size: **L** (≈ 4–5 working sessions, including the learner's lesson review and revision cycle). A planning estimate, not a calendar deadline.

**Decisions D1–D10: approved in principle** (24 Nov 2026). This final plan incorporates them and the learner's clarifications on educational depth, the small D5 interaction, the meaning of **Seen**, and the L-size estimate. Implementation remains blocked until explicit final approval of this plan.
Depends on: M1 (approved 24 Nov 2026)

---

## 1. Objective

Turn the M1 shell into a working school: a curriculum you can navigate, a lesson format that enforces the teaching method, local progress tracking, a dashboard that tells you where you are, and one complete, approved lesson that proves the whole template.

**At the end of M2 you can:**
- open the dashboard and continue exactly where you stopped;
- browse all ten subjects, the Typography modules and their lessons;
- study **The Language of Type** end to end: nine sections, specimens, self-check questions, an exercise;
- look up every term the lesson introduces in Reference;
- mark the lesson complete, see that reflected everywhere, and keep it through a reload and a backup.

**Still out of M2:** the graded quiz engine and skills evidence (M5), the lab framework (M4), lessons 2–8 (M3), AI (M6+).

### What M2 reuses from M1, unchanged
The design system, all 18 components, the shell and header, the overlay, the settings module, backup, and the test harness. M2 **adds** to them and changes only these M1 items:

| M1 item | Change in M2 | Why |
|---|---|---|
| Home page (`/`) | Replaced by the dashboard | Planned in M1 ("replaces this page in M2"). The M1 "Course of study" list moves into `/learn` |
| `/learn`, `/reference` placeholders | Replaced by real pages | Planned |
| `lib/data/records.ts` `migrations` list | One entry appended (`lessonProgress`) | The list was built for exactly this |
| `scripts/check-tokens.ts` | Also scans `content/` | Lesson figures must follow the token rules too |
| `strings/en.ts`, `areas` | New text; `learn`/`reference` lose their "coming soon" data | Copy only |
| Scope test (criterion 18 of M1) | Updated: MDX is now allowed; still no auth, Supabase or AI | The rule moves with the roadmap |

---

## 2. Dashboard: structure and experience

The dashboard answers three questions in this order: **Where was I? What comes next? How far have I come?** It holds no decoration and no empty boxes for features that don't exist yet; it grows as later milestones add data (skills in M5, critiques in M7).

```
┌──────────────────────────────────────────────────────────────────────┐
│ Masthead (unchanged)                                                 │
├──────────────────────────────────────────────────────────────────────┤
│ Good evening.                                     (display, serif)   │
│ ───────────────────────────────────────────────────────────── ink rule│
│ CONTINUE                          │  UP NEXT                          │
│ Typography · Foundations · 1 of 8 │  Anatomy of Letterforms           │
│ The Language of Type    (3xl)     │  Planned — arrives in M3          │
│ Last read: Explanation · 2 days   │                                   │
│ ▬▬▬▬▬▬▬▬▬▭▭▭▭▭  5 of 9 sections   │                                   │
│ [ Continue reading ]  (primary)   │                                   │
├──────────────────────────────────────────────────────────────────────┤
│ COURSE PROGRESS                                                      │
│ 01 Typography          Foundations  ▬▭▭▭▭▭▭▭  1 of 8 complete       │
│ 02 Spacing and grids   Outline                                       │
│ …  (all ten, quiet)                                                  │
├──────────────────────────────────────────────────────────────────────┤
│ AWAITING YOUR REVIEW (only while drafts exist)                       │
│ The Language of Type — Draft v2 · Review checklist →                 │
├──────────────────────────────────────────────────────────────────────┤
│ RECENT (last 5 events: opened, completed, revised since completed)   │
├──────────────────────────────────────────────────────────────────────┤
│ Backup reminder (caution callout) — only if progress exists and the  │
│ last backup is older than 14 days or missing                         │
└──────────────────────────────────────────────────────────────────────┘
```

**States**
| State | What the dashboard shows |
|---|---|
| First visit (no progress) | A short welcome, then "Begin with *The Language of Type*" as the single primary action, and the course list |
| Lesson in progress | Continue block with the section you last reached; the button deep-links to it |
| All available lessons complete | "You've completed every published lesson" + what arrives next and when |
| A completed lesson was revised | A "Revised since you read it" tag in Recent and on the lesson |
| Drafts exist | "Awaiting your review" list (you are both learner and reviewer) |
| Storage unavailable | A plain message that progress can't be saved in this browser; lessons still work |

**Layout:** at 1024px and up, Continue (7 columns) sits beside Up next (5 columns). Below that they stack. Progress bars are plain HTML rows: a 2px rule, with an accent fill for completed lessons only.

**Next-lesson logic** (pure function, unit-tested):
1. *Continue* = the most recently updated lesson that is `in-progress`.
2. *Up next* = the first lesson in curriculum order that is not completed, is written, and whose prerequisites are completed. If no written lesson qualifies, show the next **planned** lesson with its milestone ("arrives in M3").
3. Drafts count as studyable (they are labelled). Planned lessons are never linkable.

---

## 3. The 10-subject curriculum

### 3.1 Organisation
```
content/
├─ curriculum/
│  ├─ subjects.json                 # the ten subjects, order, status, approved topic outlines
│  └─ typography/
│     ├─ subject.json               # modules, their order, lesson order, planned lessons
│     └─ foundations/
│        └─ language-of-type/       # one folder per WRITTEN lesson
│           ├─ meta.json            # lesson metadata (validated)
│           ├─ lesson.mdx           # the lesson text and sections
│           ├─ quiz.json            # assessment questions (validated)
│           └─ figures.tsx          # this lesson's original specimens
├─ reference/terms.json             # glossary entries
├─ skills.json                      # skill taxonomy
└─ registry.ts                      # typed index of all content (see §4.3)
```

| Level | Defined in | Shown as |
|---|---|---|
| Subject (10) | `subjects.json` | `/learn` — the table of contents |
| Module | `<subject>/subject.json` | `/learn/typography` |
| Lesson | `subject.json` (order, title, planned) + its own folder once written | `/learn/typography/foundations` and the lesson page |

**Statuses:** subject = `active` (Typography) | `outline` (the other nine). Lesson = `planned` (no folder yet) | `draft` | `in-review` | `approved`.

**Subjects 2–10** show the topic lists already approved in CURRICULUM.md, labelled "Outline". **Their modules are not invented now**: each subject's modules are designed and brought to you for approval when that subject begins. Typography shows its four approved modules; Module 1 lists its eight lessons, with Lesson 1 written and Lessons 2–8 "Planned (M3)".

### 3.2 Routes
| Route | Page |
|---|---|
| `/learn` | All ten subjects as an editorial contents page: number, title, status, topics, your progress |
| `/learn/[subject]` | Subject introduction, modules with level and lesson count, topic outline |
| `/learn/[subject]/[module]` | Module introduction, objectives, lessons in order with status and your progress |
| `/learn/[subject]/[module]/[lesson]` | The lesson |
| `/reference`, `/reference/[term]` | Glossary index (A–Z) and term pages |

All pages are generated statically at build time from the registry. Unknown slugs get the designed 404 page.

### 3.3 Lesson page layout
```
 ≥1024px:  │ module nav (3 col) │ lesson column, measure (6 col) │ on this page (3 col) │
 <1024px:  module nav and "on this page" collapse into a disclosure above the lesson
```
- **Left rail:** the module's lessons with status and a completion mark (✓ by shape, not colour).
- **Right rail:** the nine sections as an on-page index. The current section is marked. Seen sections get a small mark. (This rail is where the Professor panel arrives in M6.)
- **Lesson header:** subject › module breadcrumb, title (display), one-sentence summary, learning objectives, estimated time, status tag, and "Revised since you read it" if applicable.
- **Footer:** "Mark lesson complete" (or "Completed on … · Mark as not complete"), then previous/next lesson.

---

## 4. The MDX lesson pipeline and schema

### 4.1 How a lesson becomes a page
```
meta.json ─┐                         ┌─► Zod validation (build + check script)
quiz.json ─┼─► content/registry.ts ──┤
figures.tsx┘   (static imports)      └─► generateStaticParams → static lesson pages
lesson.mdx ──► @next/mdx (Turbopack) ──► React components from mdx-components.tsx
                                          (section components, specimens, terms…)
```
- `@next/mdx` compiles `lesson.mdx` into a React component at build time. MDX is Markdown that can contain components, so prose stays readable and specimens are real React.
- **Metadata is JSON, not frontmatter.** `@next/mdx` has no frontmatter support. The plugins that add it would mean extra dependencies, and plugin options under Turbopack must be serialisable. JSON beside the MDX is validated by the same Zod schema everywhere.
- **No remark/rehype plugins** in M2. Headings get their ids from the section components, not a plugin.
- **The registry** (`content/registry.ts`) statically imports every subject, lesson meta, quiz and lesson MDX. Static imports mean no filesystem reads at request time, so every page prerenders. That works with Cache Components and with the static review preview. Adding a lesson adds one line. The content check fails if a lesson folder isn't registered, or a registered lesson has no folder.

### 4.2 Lesson metadata (`meta.json`, validated by Zod)
```jsonc
{
  "id": "typography.foundations.language-of-type",   // stable; never changes
  "slug": "language-of-type",
  "title": "The Language of Type",
  "summary": "The words and units designers use to talk precisely about type.",
  "objectives": ["Distinguish typeface, font and family", "…"],
  "level": "foundation",
  "estimatedMinutes": 45,
  "skills": ["typo.vocabulary.typeface-font", "…"],     // must exist in skills.json
  "prerequisites": [],                                   // lesson ids
  "lab": { "id": "anatomy-explorer", "preset": "em-square-and-body", "arrives": "M4" },
  "references": [{ "author": "Robert Bringhurst", "title": "The Elements of Typographic Style", "edition": "4th", "note": "Measurement; terminology" }],
  "status": "draft",                                     // draft | in-review | approved
  "version": 1,                                          // increments on every content revision
  "review": { "approvedOn": null, "approvedVersion": null, "notes": [] }
}
```

### 4.3 Supporting content
- **`quiz.json`:** 8–12 questions. Types in M2: `single-choice` (text options), `visual-choice` (options are specimen ids from `figures.tsx`) and `true-false-why`. Each has `explanation` and `claim` (principle / convention / preference). M5's graded engine reads the same file unchanged.
- **`skills.json`:** `{ id, subject, name, description }`. M2 defines the Typography Foundations skills that Lesson 1 needs (about 6).
- **`reference/terms.json`:** `{ id, term, short, definition, seeAlso[], introducedIn (lesson id), figure? }`.

### 4.4 Rules the content check enforces (`npm run check:content`, part of `npm run check`)
1. `meta.json`, `quiz.json`, `subjects.json`, `subject.json`, `skills.json` and `terms.json` all pass their schemas.
2. The nine section components appear **exactly once each, in order**, and nothing sits outside them.
3. Authors use only `###` and `####` headings. Section titles come from the components, so every lesson is consistent.
4. Each section meets its Quality Standard minimum (table in §5).
5. Every `<Term id>` exists in Reference; every skill, prerequisite and lab id exists.
6. Quiz: 8–12 questions, exactly one correct answer each (or a defined answer for true/false), every question has an explanation and a claim type.
7. Registry and folders match.
8. The MDX compiles. Syntax errors fail the check with file and line.

The check parses the MDX syntax tree with `@mdx-js/mdx`, which `@next/mdx` already brings in, rather than searching the text. That way it can't be fooled by a component name mentioned inside prose.

---

## 5. The nine lesson sections

Authors write only what's inside each section. The component supplies the heading, the anchor id, the on-page index entry and the progress tracking.

| # | Component | Heading shown | Purpose | Required content (checked) | Allowed parts |
|---|---|---|---|---|---|
| 1 | `<Concept>` | Concept | The idea in plain words and why it matters to a working designer | 1–3 paragraphs; no sub-headings | prose, `<Term>`, `<Claim>` |
| 2 | `<Explanation>` | Explanation | The full reasoning: terms, history where it explains the convention, how it works | ≥ 2 `###` sub-sections | prose, `<Term>`, `<Claim>`, `<Figure>`, `<Note>` |
| 3 | `<Examples>` | Examples | Seeing it | ≥ 4 `<Specimen>`, of which ≥ 2 are `<Compare>` (good/poor with explanation) | `<Specimen>`, `<Compare>`, prose |
| 4 | `<InPractice>` | In practice | How professionals decide, in real situations | ≥ 2 `<Scenario title context decision>` | `<Scenario>`, `<Claim>` |
| 5 | `<CommonMistakes>` | Common mistakes | What goes wrong, why, and the fix | ≥ 4 `<Mistake title why fix>` | `<Mistake>` |
| 6 | `<TryIt>` | Try it | Interactive demonstration | `<LabSlot lab preset>` **or** `notApplicable="reason"` | `<LabSlot>`, inline interactive specimen |
| 7 | `<Exercise>` | Exercise | Practice on real work | one `<Brief objective deliverable>` with ≥ 3 `<Criterion>` | `<Brief>`, `<Criterion>`, prose |
| 8 | `<Assessment>` | Check your understanding | Test understanding | renders `quiz.json`; 8–12 questions | — (data-driven) |
| 9 | `<Takeaways>` | Key takeaways | What to remember | 5–8 `<Takeaway claim="…">` | `<Takeaway>` |

**Claims everywhere:** `<Claim type="principle|convention|preference">` renders with the M1 `Callout` + `ClaimTag`. Every Takeaway carries a claim type.

**Specimens:** `<Specimen id caption>` wraps an original figure from the lesson's `figures.tsx` (SVG or HTML set in the system's fonts, sized by tokens). `<Compare>` shows two specimens side by side, labelled *Weaker* / *Stronger*. The words carry the meaning; colour only supports it. A sentence explains the difference. On a phone they stack.

**Draft lessons** show the M1 caution banner "Draft — pending your review (version N)". At the end they add an automatic **Review checklist**: each Quality Standard item with its measured count (e.g. "Specimens: 5 of ≥ 4 ✓"). The checklist also lists the items only you can judge: accuracy, clarity, level, tone.

---

## 6. Pilot lesson: "The Language of Type"

**Module:** Typography Foundations · Lesson 1 of 8 · ~45 minutes · Prerequisites: none.

**Objectives.** After the lesson you can:
1. Distinguish *typeface*, *font*, *font family* and *style*, and say when the difference matters.
2. Distinguish a *character* from a *glyph*, and recognise ligatures and alternates.
3. Use the typographer's units: point, pica, em, en. Convert between print and screen units (1 in = 72 pt = 6 pc = 96 CSS px).
4. Explain why type size measures the *body* (the em square), not the visible letters, and so why two typefaces "at 16 px" look different sizes.
5. Write a complete, unambiguous type specification.

### Section outline
| Section | Planned content |
|---|---|
| **Concept** | Precise vocabulary is how designers make decisions repeatable. "Make the font bigger" is a wish; "Newsreader Medium, 39/44 px" is a specification. |
| **Explanation** | (a) From metal to file: typeface as the design, font as a specific delivery of it (historically one size and style of metal type; today a file); usage drift and why the distinction still matters (licensing, file management). (b) Characters and glyphs: Unicode characters are abstract; glyphs are the drawn shapes; one character can have many glyphs (two-storey *a* in Newsreader roman vs one-storey in its italic); ligatures are one glyph for several characters. (c) Measuring type: the point's history (Fournier, Didot, American point), the DTP/PostScript point of 1/72 in that all modern software uses, the pica (12 pt), the em (equal to the current type size), the en (half an em). (d) Size measures the body: the em square, and why x-height and cap height vary within the same size. (e) On screen: the CSS reference pixel (1/96 in), 1 pt = 1⅓ px, and relative units (em, rem); why this school sets type in rem. |
| **Examples** (5 specimens, 2 comparisons) | S1 *Same size, different appearance*: Newsreader, Instrument Sans and JetBrains Mono at 64 px, each drawn with its em square, baseline and x-height. S2 *One character, several glyphs*: *a* roman vs italic; "fi" with and without ligature, if Newsreader supports it (verified during drafting; otherwise another real ligature or alternate). S3 *The unit ruler*: 1 inch = 72 pt = 6 pc = 96 px, drawn to scale. S4 *Hyphen, en dash, em dash* at the same size with their uses. Compare 1 *A vague brief vs a specification*. Compare 2 *Matching by number vs matching by eye* (two typefaces at the same px vs optically matched). |
| **In practice** | (1) Writing type specs for a developer handoff: family, style, size/line-height, tracking, units. (2) A print brief says "12 pt": what that means in the print file and on screen. (3) Font files and licences come per font and per use (desktop, web, app), which is where the typeface/font distinction has practical consequences. Described factually, not as legal advice. |
| **Common mistakes** (5) | Calling every typeface a "font"; assuming the same point size means the same visual size; mixing pt and px in a screen spec (or turning 12 pt print into 12 px); hyphens for ranges and double hyphens for dashes; typing look-alike characters instead of the right glyph (x for ×, " for ″). |
| **Try it** | `LabSlot`: Anatomy Explorer, preset `em-square-and-body` (built in M4). **Plus, under approved decision D5:** one deliberately small inline interactive specimen. A single existing M1 `Slider` changes the size of S1's three typefaces together, with a simple x-height readout. It demonstrates one concept only (equal nominal size does not mean equal visual appearance). It must not grow into a multi-control lab, add a new interaction framework, or duplicate M4's laboratory. |
| **Exercise** | *Type specification audit.* Take one recent piece of your own work. Write a one-page spec: for each text role, typeface, family, style, size in its native unit with the conversion, line height. Mark three places where a character should use a specific glyph (dash, ligature, symbol). Criteria: correct terminology; correct units and conversions; every role fully specified; character/glyph decisions identified. Self-assessed in M2; AI Critique can assess it in M7. |
| **Check your understanding** | 10 questions, including 3 visual: which specimen shows two glyphs of one character; which typeface looks largest at the same size and why; 1 pica in points; 12 pt in CSS px (16); 3 picas in px (48); what an em measures; en vs em dash use; typeface vs font in a licensing scenario; characters vs glyphs in "office" set with a ligature; why "16 px" doesn't fix visual size. Each answer explained, with a claim type. |
| **Key takeaways** | 6 points, each labelled (e.g. *principle*: size measures the body, not the letter; *convention*: 1 pt = 1/72 in in modern software; *convention*: everyday speech says "font" for "typeface", but specifications should not). |

**Reference terms introduced (12):** typeface, font, font family, style, character, glyph, ligature, point, pica, em, en, em square.
**Skills (6):** `typo.vocabulary.typeface-font`, `typo.vocabulary.character-glyph`, `typo.measurement.print-units`, `typo.measurement.em-en`, `typo.measurement.screen-units`, `typo.measurement.body-size`.
**References (checked during drafting, listed in the lesson):** Bringhurst, *The Elements of Typographic Style*; Lupton, *Thinking with Type*; The Unicode Standard (characters and glyphs); W3C *CSS Values and Units* (absolute lengths); OpenType specification (units per em). All examples are original; no text is reproduced from these sources.

### Review process for this lesson
1. I draft the lesson with status `draft`, then run the content check and the automatic checklist.
2. I publish a preview of the draft lesson to you and give a short summary of claims you may want to verify.
3. You review. I revise; each revision increments `version`.
4. On your explicit approval in chat, I set `status: approved`, `approvedOn`, `approvedVersion`, and record it in DEVELOPMENT_LOG.

M2 is complete only with this lesson approved.

---

## 7. Local lesson progress

### 7.1 Where it lives
- **IndexedDB**, new collection `lessonProgress`, added by **migration version 2** in `lib/data/records.ts`. This is the first real use of the migration list built in M1. The database goes from version 1 (no stores) to version 2.
- **Nothing new in localStorage.** The planned "last-viewed lesson" setting is dropped (decision D6). *Continue* is derived from the progress records, so each fact has one home.

### 7.2 Record shape (Zod-validated)
```ts
{
  id: string;              // UUID (BaseRecord)
  createdAt, updatedAt, schemaVersion: 1,
  lessonId: string;        // unique index
  status: "in-progress" | "completed";   // "not started" = no record
  sectionsSeen: SectionKey[];            // subset of the nine
  lastSection: SectionKey;
  activeSeconds: number;   // time with the lesson visible and in use
  completedAt: string | null;
  contentVersion: number;  // lesson meta.version when last opened / completed
}
```

### 7.3 How it is recorded
| Event | Effect |
|---|---|
| Open a lesson | Creates the record (`in-progress`) if none, or updates `lastSection` and `contentVersion` |
| A section is **seen** | Its heading has entered the reading area and either remained visible for ≥ 8 seconds or the learner deliberately scrolled through it. Added to `sectionsSeen`. The interface labels this only as **Seen**; it is not evidence of understanding, mastery or learning. |
| Reading time | Counted only while the tab is visible and there was input in the last 2 minutes. Saved at most every 15 seconds. |
| Mark complete | **Your explicit action only**, never automatic from scrolling. Sets `completed` and `completedAt` |
| Mark as not complete / reset lesson progress | Available on the lesson; reset asks for confirmation (M1 Dialog) |
| Lesson revised after completion | `meta.version > contentVersion` → "Revised since you read it" |

**Access:** a new `lib/data/progress.ts` module (`getLessonProgress`, `listProgress`, `markSeen`, `completeLesson`, `resetLesson`) and a `useLessonProgress` hook. Features never touch the collection directly; the M1 boundary test still applies. Existing backup export/import includes `lessonProgress` automatically.

**Older backups:** an M1 backup (no `lessonProgress`) still imports. Import replaces data, as its dialog already says, so it clears progress. A test covers this.

---

## 8. Reference (basics)

- `/reference`: A–Z index of terms with their one-line definitions.
- `/reference/[term]`: definition, a drawn figure where useful, "See also", and "Introduced in" linking to the lesson section.
- `<Term id="glyph">glyphs</Term>` in lessons links to the term page and shows the short definition on hover/focus as accessible text, not a custom tooltip widget.

---

## 9. File structure (new and changed)

```
content/                                   # NEW (see §3.1)
src/
├─ mdx-components.tsx                      # NEW: required by @next/mdx (maps MDX elements to our components)
├─ app/(main)/
│  ├─ page.tsx                             # CHANGED: dashboard
│  ├─ learn/page.tsx                       # CHANGED: curriculum contents
│  ├─ learn/[subject]/page.tsx             # NEW
│  ├─ learn/[subject]/[module]/page.tsx    # NEW
│  ├─ learn/[subject]/[module]/[lesson]/page.tsx   # NEW
│  ├─ reference/page.tsx                   # CHANGED
│  └─ reference/[term]/page.tsx            # NEW
├─ features/
│  ├─ curriculum/                          # NEW: registry access, schemas, navigation, next-lesson logic
│  ├─ lesson/                              # NEW: section components, specimens, Term, Claim, review checklist, self-check
│  ├─ dashboard/                           # NEW
│  └─ reference/                           # NEW
├─ lib/data/progress.ts                    # NEW
└─ lib/data/records.ts                     # CHANGED: migration v2 appended
scripts/check-content.ts                   # NEW
scripts/check-tokens.ts                    # CHANGED: also scans content/
tests/unit/ + tests/e2e/                   # NEW tests (see §10)
```

**New dependencies (exactly four):** `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`. These are the official Next.js MDX packages. Nothing else.

---

## 10. Acceptance criteria

**Foundation (carried from M1)**
1. `npm run check` passes completely, now including the content check. `npm run dev` has no errors or warnings.
2. All M1 behaviour still works; the M1 browser tests still pass (updated only where M2 intentionally changes a page).

**Curriculum & navigation**
3. `/learn` lists all ten subjects in order with status and approved topic outlines; Typography links through to its modules.
4. Subject, module and lesson pages exist for all registered content, are statically generated, and unknown slugs return the designed 404.
5. Planned lessons are visible but not linkable, and say which milestone brings them.
6. The header marks Learn as current on every `/learn/...` page; breadcrumbs are correct.

**Lesson pipeline**
7. The content check fails on each rule in §4.4, proven with deliberately broken fixtures, and passes on the real content.
8. The lesson renders the nine sections in order with fixed headings, anchors and the on-page index; the left rail lists the module's lessons.
9. Draft lessons show the draft banner and the automatic review checklist; approved lessons show neither.
10. `<Term>` links resolve; every term the lesson introduces has a Reference page.
11. Self-check questions reveal their answer and explanation on request, keyboard-operable, with nothing scored or stored (scoring comes in M5).

**Progress**
12. Opening a lesson creates an in-progress record. Seen sections are recorded under the rules in §7.3. Completion happens only by explicit action and can be undone. All of it survives a reload.
13. The database upgrades from version 1 to 2 without losing anything; export includes `lessonProgress`; importing an M1-format backup works.
14. No file outside `lib/data` touches storage; no new localStorage keys.

**Dashboard**
15. Correct output for each dashboard state in §2, verified by unit tests of the next-lesson logic and browser tests of the first-visit, in-progress, completed and revised states.
16. Continue deep-links to the last section reached.

**Pilot lesson**
17. "The Language of Type" meets every Quality Standard minimum (machine-checked) and lists its references.
18. **You approve the lesson** (status `approved`, version recorded).

**Quality**
19. Zero axe violations and no horizontal overflow on every new route at 360/768/1024/1440px. Screenshots saved, and the private preview republished for your review.
20. Body text in lessons stays within 60–72 characters per line at desktop widths.
21. No authentication, Supabase, AI or lab framework code is introduced.

**Review**
22. You review the real interface (dashboard, curriculum, lesson) and approve M2 before M3 begins.

### Testing requirements
| Layer | Tests |
|---|---|
| Unit | Content schemas (valid and invalid fixtures for each); registry/folder consistency; content-check rules (one failing fixture per rule); next-lesson logic (table of cases); progress repository (create, seen, complete, undo, reset); migration v1→v2 with existing data; backup round trip with progress; "revised since" detection |
| Browser | Curriculum navigation at every level; lesson structure and on-page index; draft banner and checklist; Term links; self-check reveal by keyboard; progress lifecycle including reload; dashboard states; reset confirmation; 404s; axe, overflow and screenshots at four widths for every new route |
| Manual | Your lesson review (accuracy, clarity, level) and your interface review |

---

## 11. Build sequence and checkpoints

**Implementation gate.** Approval of decisions D1–D10 is not approval to start coding. No M2 implementation, dependency installation or lesson drafting begins until the learner explicitly approves this final plan.

**Educational quality guardrail.** The pilot lesson is never shortened to meet the estimate. Every section meets the Curriculum Quality Standard; explanations teach the reasoning as well as the terminology; examples are original and explained; factual claims are supported by the references listed in the lesson. If review finds gaps, the lesson is revised before M2 is marked complete. The estimate is a planning guide, not a reason to lower the standard.

**Interaction scope guardrail.** The D5 inline specimen is one small, focused demonstration using the existing M1 Slider. No lab framework, multi-control playground or M4 lab implementation is permitted in M2.

**Progress language guardrail.** `sectionsSeen` records exposure only. A seen section is never presented as learned, understood, mastered or completed. Lesson completion remains a separate, explicit learner action.


| Step | Work | Checkpoint with you |
|---|---|---|
| 2a | MDX pipeline, schemas, registry, section components, content check, using a test-fixture lesson | — |
| 2b | Curriculum pages, Reference, lesson page layout | — |
| 2c | Progress storage (migration v2), dashboard | — |
| 2d | Draft "The Language of Type"; publish preview | **You review the lesson** → revisions → **approval** |
| 2e | Full checks, screenshots, docs, preview | **You review M2** → approval |

---

## 12. Decisions (approved in principle, 24 Nov 2026)

| # | Decision | Recommendation | Alternative |
|---|---|---|---|
| **D1** | MDX tooling | **`@next/mdx`** (official; 4 packages) | `next-mdx-remote` or runtime compilation: more moving parts, no benefit for local files |
| **D2** | Where lesson metadata lives | **`meta.json` + `quiz.json` beside the MDX, plus a typed static registry** (no frontmatter plugins; fully static pages; works with the preview) | Frontmatter in MDX (needs extra plugins; awkward under Turbopack) |
| **D3** | Section structure | **Section components supply fixed headings**; authors write only `###`/`####`; Quality Standard checked by the content check | Free-form headings checked by convention (drift over 300+ lessons) |
| **D4** | Assessment in M2 | **Self-check**: questions authored in full now; answers reveal on request; nothing scored or stored. M5 adds grading and skills evidence from the same file | Placeholder until M5 (the pilot lesson would ship without its assessment) |
| **D5** | "Try it" in the pilot lesson | **Lab slot for M4, plus one small inline interactive specimen** using the existing Slider (equal size ≠ equal appearance) | Lab slot placeholder only, until M4 |
| **D6** | Continue / last position | **Derived from `lessonProgress` records**; the planned "last-viewed lesson" localStorage setting is dropped | Also store it in settings (two homes for one fact) |
| **D7** | Lesson approval | **Status lives in `meta.json`**; I change it only after your explicit approval in chat, and log it. Drafts are readable, with a banner and an automatic checklist | An in-app "Approve" button (it would write to the browser, not the source, so they would disagree) |
| **D8** | Subjects 2–10 | **Show approved topic outlines only**; modules for each subject designed and approved when that subject begins | Draft module outlines for all nine now (unreviewed structure would appear in the app) |
| **D9** | Lesson figures | **Co-located `figures.tsx` per lesson**, held to the token rules | One central figures library (harder to review lesson by lesson) |
| **D10** | Section "seen" rule | **8 seconds in view or scrolled through**, labelled "seen", never "learned"; completion is manual only | Scroll-depth only, or automatic completion |

### Estimate reconciliation
The M2 plan's **L (≈ 4–5 working sessions)** is the controlling estimate; the Product Roadmap now matches it. It covers implementation, automated verification, the pilot lesson review and revision cycle, responsive visual review, documentation and final learner approval. It is not a fixed calendar deadline.

### Not yet resolved from M1
- **GitHub repository:** still to be set up before the first push. M2 work can proceed locally in the meantime.

---

## 13. Final approval gate

All ten decisions D1–D10 have been approved in principle. The clarifications on educational depth, the deliberately small D5 interaction, the meaning of **Seen**, and the L-size estimate are incorporated above.

**Final approval given by the learner on 24 Nov 2026. Implementation authorised; all guardrails in §11 remain in force.**
