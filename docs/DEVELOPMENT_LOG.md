# DESIGN ACADEMY — Development Log

Newest entries first. Each entry records what was done, decisions made, outstanding tasks and known limitations.

---

## 2026-11-24 — M2 step 2a complete: lesson pipeline

**Built**
- `@next/mdx` pipeline (the four approved packages, exact versions: `@next/mdx` 16.4.6, `@mdx-js/loader` 3.1.1, `@mdx-js/react` 3.1.1, `@types/mdx` 2.0.14). No remark/rehype plugins.
- Zod schemas for subjects, subject detail, lesson meta (approval must match version), quiz (8–12, exactly one correct option, unique ids), skills, terms, labs.
- `content/`: ten subjects with approved topics; Typography's four modules and their lessons (all `plannedFor`, Lesson 1 `M2`); 6 Typography Foundations skills; 7 labs; empty glossary (Lesson 1 terms arrive in step 2d).
- Typed static registries: `content/registry.ts` (curriculum, no lessons yet) and `content/fixtures/registry.ts` (test fixtures only).
- Nine section components with fixed headings and anchors; lesson parts (Claim, Note, Scenario, Mistake, Brief, Criterion, Takeaway); per-lesson bound components (Specimen, Compare, Term, LabSlot, Assessment); self-check (decision D4).
- Content check (`npm run check:content`, now part of `check` and `check:fast`): all eight approved rules, by parsing the MDX syntax tree.
- Dummy lesson *How a Lesson Is Built* (test fixture), rendered through the real pipeline at **`/system/lesson`**.

**Verified:** `npm run check` passes: token check, content check, **136 unit tests** (40 content-check cases, one broken lesson per rule), build, **68 browser tests** (M1's 58 + 10 new: section order, keyboard self-check, glossary focus, labels, measure, axe/overflow/screenshots at 4 widths). Browser console clean in dev.

**Additions beyond the plan's letter, for the learner's review**
1. **`/system/lesson`**: the dummy lesson is shown on a design-system page (a living specimen of the lesson template) so the pipeline is proven end to end in a real build. It is not in the curriculum or navigation; linked from `/system`.
2. **Typographic quotes rule** added to the content check: prose and content JSON must use “ ” ‘ ’, never straight quotes. It immediately caught 8 instances, including in `labs.json`. Two straight apostrophes in M1's `/system` copy were corrected for consistency.
3. `<Compare>` takes an optional `caption`; `<Figure>` is an alias of `<Specimen>` for use in Explanation.
4. New token `--container-tip` (288px) for glossary pop-ups, so they fit a 360px screen.

**Technical notes**
- `@mdx-js/mdx` and `vfile` are ESM-only; the content check loads them with a dynamic import so it runs from the tsx script and Vitest alike.
- `@content/*` path alias added (tsconfig and Vitest).
- Prettier ignores `*.mdx` (it supports MDX 1 only).
- M1 scope test updated per the approved plan: MDX allowed; auth, cloud database, AI and payments still forbidden (word-boundary fix after "Designing" matched "signin").
- The dev server prints "Slow filesystem detected" in this cloud workspace. That is about the workspace disk, not the app.

**Next:** step 2b — curriculum pages, Reference, lesson page layout.

---

## 2026-11-24 — Milestone 2: ✅ APPROVED — implementation started (step 2a)

- The learner gave **explicit final approval** of the M2 plan. Status: **Approved — In Progress**.
- All guardrails remain in force: implementation gate, educational quality, D5 interaction scope, **Seen** = exposure only.
- Starting **step 2a**: MDX pipeline, lesson schemas and typed registry, nine section components, content validation, and a dummy lesson to test the full pipeline.
- D6 applied: TECHNICAL_ARCHITECTURE no longer lists a "last-viewed lesson" localStorage setting; *Continue* derives from `lessonProgress`.
- Local development only. Nothing is pushed until the private GitHub repository is configured.

---

## 2026-11-24 — Roadmap clarification: basic vs skills-based progress

- **M5 renamed** from "Quizzes & local progress tracking" to **"Quizzes, Assessments & Skills-Based Progress"**: graded quizzes, module assessments, skills evidence and the Progress page. It builds on M2's progress records rather than introducing progress tracking.
- **Priority order clarified:** M2 delivers *basic lesson progress* (started, sections seen, completed, continue); M5 delivers *skills-based progress*.
- The M2 plan is unchanged; it already assigns grading and skills evidence to M5. M1_PLAN's "quizzes and progress (M5)" is left as written, as the record of a closed milestone.
- **Status:** M2 plan approved in substance; awaiting explicit final approval. No implementation started.

---

## 2026-11-24 — M2 plan revised to final; decisions approved in principle

- The learner approved decisions **D1–D10 in principle** and supplied a revised final plan and roadmap.
- Incorporated into `docs/milestones/M2_PLAN.md`: implementation gate; educational quality guardrail (the pilot lesson is never shortened to meet the estimate); D5 interaction scope guardrail (one Slider, one concept, no lab framework); progress language guardrail (**Seen** = exposure only); estimate reconciliation; final approval gate (§13).
- Roadmap: M2 size confirmed as **L (≈ 4–5 working sessions, including learner review)**, a planning estimate, not a deadline. The supplied roadmap was based on an earlier version that still listed M1 as awaiting review; M1's approved status was kept.
- D6 consequence: TECHNICAL_ARCHITECTURE's "last-viewed lesson (M2)" localStorage setting will be removed when implementation begins.
- **Status: awaiting final approval. No M2 code, dependencies or lesson drafting yet.**

---

## 2026-11-24 — Milestone 2 planned; Milestone 1 approved

**M1 — ✅ APPROVED.** The learner reviewed the real interface, tested the responsive layouts and approved M1. All 19 acceptance criteria met (89 unit and 58 browser tests passing). Outstanding from M1: GitHub repository set-up before the first push.

**M2 — 📝 plan written, awaiting approval** (`docs/milestones/M2_PLAN.md`). Summary:
- Dashboard answering "Where was I? What next? How far have I come?", with first-visit, in-progress, all-complete, revised-lesson and review-queue states.
- Curriculum: `content/` folder; ten subjects with approved topic outlines; Typography's four modules; lessons as `meta.json` + `lesson.mdx` + `quiz.json` + `figures.tsx`, indexed by a typed static registry.
- MDX via `@next/mdx` (4 new packages); no frontmatter or remark/rehype plugins.
- Nine section components with fixed headings; Quality Standard enforced by `scripts/check-content.ts`.
- Pilot lesson "The Language of Type": 5 specimens (2 comparisons), 3 scenarios, 5 mistakes, 10 self-check questions, 6 takeaways, 12 reference terms, 6 skills.
- Progress in IndexedDB `lessonProgress` (migration v2); completion manual only; "seen" never presented as "learned".
- Ten decisions (D1–D10) presented for approval.

**Proposed change to an approved document (pending D6):** TECHNICAL_ARCHITECTURE lists "last-viewed lesson (M2)" as a localStorage setting. The M2 plan proposes deriving it from progress records instead. The architecture doc will be updated only if D6 is approved.

---

## 2026-11-24 — Milestone 1: Application foundation & design system — ✅ APPROVED

**Approval received:** M1 plan, colour corrections (accent `#C13F24`, `rule-strong` `#86817A`), decisions A1–A7, review via private preview + screenshots, private GitHub repository as code home (to be confirmed before any push), API key deferred to M6.

**Clarification applied before building:** localStorage is the single source of truth for small settings; IndexedDB holds learning records and images only (ADR-9). M1_PLAN and TECHNICAL_ARCHITECTURE updated.

**Delivered**
| # | Deliverable | Result |
|---|---|---|
| D1 | Scaffold | Next.js 16.4.6 (App Router, Turbopack, Cache Components), React 19.3, TypeScript strict, Tailwind 4.3.3 |
| D2 | Tokens | `tokens.css` with Tailwind defaults wiped; `tokens.ts` mirror kept in sync by tests |
| D3 | Fonts | Newsreader, Instrument Sans, JetBrains Mono self-hosted via `next/font/local`, OFL licences included |
| D4 | Components | 18 components, all states, documented on `/system` |
| D5 | Shell | Journal-style masthead; 8 areas + `/system`; designed "arrives in M_" pages; mobile menu; skip link; designed 404 |
| D6 | `/system` | Eight sections; live type sizes, live contrast from the stylesheet, live characters-per-line |
| D7 | Overlay | Columns, gutters, margins and 4px baseline over the whole document; button + Shift + G; remembered |
| D8 | Data layer | `lib/data`: settings (localStorage), records (IndexedDB, no collections yet), backup, storage |
| D9 | Backup | Export (download), copy to clipboard, import with validation + confirmation; persistent-storage status |
| D10 | Tooling | `npm run check`, token check, ESLint storage rules, Vitest, Playwright + axe, pre-commit hook |
| D11 | Docs | README; DESIGN_SYSTEM, TECHNICAL_ARCHITECTURE, ROADMAP, M1_PLAN updated; docs copied into repo |

**Verification (all automated unless stated)**
- `npm run check`: types, lint, formatting, token check, **89 unit tests**, production build, **58 browser tests** — all pass.
- Browser tests cover every route at 360/768/1024/1440px: one H1, no horizontal overflow, zero axe violations (WCAG 2.0–2.2 A/AA), no console errors, no external requests; screenshots saved.
- `npm run dev`: no warnings or errors in terminal or browser console (checked manually on all routes).
- Visual review of screenshots at all widths (Claude); final design review is the learner's (criterion 19).

**Decisions made during implementation**
- Reading measure set to **36rem (≈576px)**, giving ≈65 characters per line; the "~680px" in v4 would give ≈77, outside the approved 60–72 range. DESIGN_SYSTEM.md updated.
- Body line height 17/28 on desktop (1.65), the nearest 4px-baseline value to 1.5–1.6.
- Type sizes step at breakpoints rather than scaling fluidly, so every line height stays on the 4px baseline.
- One custom variant (`is-hover`, `is-focus`, `is-active`) serves both real interaction and forced specimen states.
- Token check extended to catch spacing steps not on the scale and unknown `text-*` utilities (Tailwind silently ignores them).
- `@types/node` set to 22 to match the Node 22 runtime; `@testing-library/jest-dom` not added (not on the approved list).
- **Review preview** (`scripts/build-preview.mjs`): a static export with Cache Components switched off (incompatible with export; M1 uses no caching), relative asset paths, `_next/` renamed `assets/` (host reserves `_` names), in-app links as plain page loads. The header maps `name.html` paths back to routes so the preview hydrates cleanly. Published as a private artifact (owner-only).

**Known limitations**
- In the preview only: Export backup cannot download (the preview frame blocks downloads; use "Copy backup to clipboard"), and browser storage may be unavailable. The local app has neither limitation.
- The preview was verified served from a nested path locally; it could not be opened on the host itself from this session (the built-in browser was not signed in to claude.ai).
- Persistent storage is granted at the browser's discretion; the result is shown in Settings.
- Local data lives in one browser; no cross-device sync (accepted).

**Outstanding**
- Learner review of the interface, `/system` and responsive layouts (criterion 19).
- GitHub repository set-up to be confirmed, then initial push.

---

## 2026-11-24 — Milestone 0: Foundation — ✅ APPROVED

**Summary**
The Foundation Proposal went through four versions and v4 was approved by the learner.

| Version | Change |
|---|---|
| v1 | Initial proposal: multi-user, Supabase, accounts, private beta |
| v2 | Personal-first direction; local storage introduced; commercial language remained |
| v3 | Commercial roadmap rows removed; extension points added |
| v4 | No authentication, profiles, Supabase, RLS or multi-user records in the initial architecture; localStorage + IndexedDB behind a data-access layer; authenticated route group removed; AI security and incremental rollout explicit; confirmed decisions removed from open questions |

**Approved decisions** (see PROJECT_OVERVIEW.md §2)
Personal, single user; no authentication; no multi-user infrastructure or payments; local persistence behind a data-access layer with a later Supabase path; modular architecture; Typography Foundations first; English; Claude drafts, learner approves content; Printed Page direction; AI via secure server routes, incrementally.

**Documents created**
`docs/PROJECT_OVERVIEW.md`, `docs/PRODUCT_ROADMAP.md`, `docs/CURRICULUM.md`, `docs/DESIGN_SYSTEM.md`, `docs/TECHNICAL_ARCHITECTURE.md`, `docs/DEVELOPMENT_LOG.md`, plus `docs/milestones/M1_PLAN.md`. `claude/FOUNDATION_PROPOSAL.md` marked Approved.

**Findings during documentation**
- Colour contrast was verified (WCAG formula). The proposed accent `#D2462A` measures **4.11:1** on paper, failing AA for normal text. Recommended `#C13F24` (4.77:1). The decorative `rule` colour (1.33:1) cannot be the only boundary of an input (WCAG 1.4.11); added `rule-strong` `#86817A` (3.52:1). Approved with the M1 plan.

**Known limitations (accepted)**
- Local data lives in one browser; no cross-device sync until optional cloud storage.
- Browser storage can be cleared; mitigated by export/import and persistent-storage request (built in M1).
