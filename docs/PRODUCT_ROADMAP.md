# DESIGN ACADEMY — Product Roadmap

Last updated: 24 Nov 2026 (M2 approved — in progress) · Based on Foundation Proposal v4 (approved)

## How milestones work
- One milestone at a time. A milestone starts only with the learner's explicit approval of its plan.
- Each milestone ends with: all checks passing (`npm run check`), a demo/review of the real interface, docs and DEVELOPMENT_LOG updated, and approval before the next starts.
- No future milestone is started early. Significant architectural or product decisions are explained and approved before implementation.
- Sizes: **S** ≈ 1 working session, **M** ≈ 2–3, **L** ≈ 4+.
- M2 is estimated at **L (≈ 4–5 working sessions)**, including the pilot lesson review and revision cycle. This is a planning estimate, not a fixed calendar deadline.

**Priority order (confirmed):** design system → curriculum and **basic lesson progress** (M2: started, sections seen, completed, continue where you left off) → Typography lessons → interactive laboratories → **graded assessments and skills-based progress** (M5: graded quizzes, module assessments, skills evidence, Progress page) → AI features, one at a time. No authentication or Supabase work in the MVP.

## Milestones
| # | Milestone | Delivers | Size | Status |
|---|---|---|---|---|
| M0 | Foundation | Proposal v4 approved; six standing docs created | S | ✅ Done (24 Nov 2026) |
| M1 | Application foundation & design system | Next.js + strict TypeScript + Tailwind tokens; fonts; core components; app shell and navigation (no auth); `/system` specimen page; "Show the system" overlay; `npm run check`; local data-access layer with export/import | M | ✅ Done (approved 24 Nov 2026) |
| M2 | Learning dashboard & curriculum navigation | MDX content pipeline, lesson schema, 9 section components, claim tags, review-status banner and checklist, content check; curriculum map of all 10 subjects; lesson layout; dashboard; local lesson progress (IndexedDB migration v2); Reference basics; Lesson 1 "The Language of Type" written, reviewed and approved; self-check questions | L (≈ 4–5 sessions, incl. learner review) | 🚧 Approved — In Progress (approved 24 Nov 2026; step 2a under way) |
| M3 | Typography Foundations curriculum | Lessons 2–8 to the Quality Standard, reviewed lesson by lesson; ~40 reference terms; lab placeholders | L | Not started |
| M4 | Interactive Typography Laboratory | Lab framework (shell, controls, readout, presets, A/B, challenges) + 7-lab Typography suite | L | Not started |
| M5 | Quizzes, Assessments & Skills-Based Progress | Graded quiz engine (reads the `quiz.json` files authored from M2), explained answers, module assessments, skills model and skills evidence, Progress page, dashboard skills snapshot. Builds on M2's basic lesson progress rather than replacing it | M | Not started |
| M6 | AI Professor — Teach | Server-side route, secure key handling, streaming chat, lesson-aware panel, local history, usage log | M | Not started |
| M7 | AI Professor — Critique | Image upload via server route, intent prompt, rubric-based structured critique, local history | M | Not started |
| M8 | Assignments & assessments | Studio, curated exercises, AI Assign, AI Assess, module project | M | Not started |
| — | **MVP complete** | Typography Foundations studied end to end; fixes from real use | — | — |
| M9+ | Next curriculum | Typography modules 2–4, then Spacing & Grid (Spacing and Grid labs), onward in an order the learner chooses | ongoing | — |

M3 before M4 by decision; lab presets are named in lesson files during M3 so M4 plugs in without rewriting. M3/M4 may be interleaved if the learner prefers.

## MVP scope
**In scope**
1. Design system, app shell, responsive navigation, WCAG 2.2 AA baseline.
2. Learning dashboard and curriculum map of all 10 subjects.
3. Typography Foundations: 8 lessons meeting the Quality Standard, ~40 reference terms, all approved by the learner.
4. Typography Laboratory: 7 labs with presets and challenges.
5. Quizzes, module assessment, skills-based progress, saved locally with backup export.
6. AI Professor: Teach and Critique through secure server-side routes.
7. Studio: practical exercises, AI-generated assignments, AI assessment, module project.

**Out of scope**
Authentication and user management, user profiles, multi-user features, Supabase or any hosted database, payments, hosting/deployment, marketing pages, other subjects' content, other labs, dark mode, portfolio builder, community, admin UI, mobile app, gamification.

## Optional future work (unscheduled)
| Item | Trigger |
|---|---|
| Supabase storage | Progress needed on more than one device, or safer backup than manual export |
| Authentication | Only if cloud storage needs it, or others use the app |
| Dark mode | Learner wants it |
| Deployment | App needed away from the learner's computer (requires access protection for AI routes) |
| Commercial expansion | Learner decides to make it a product; gets its own proposal |
