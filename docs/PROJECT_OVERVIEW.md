# DESIGN ACADEMY — Project Overview

Status: **M0 and M1 approved (24 Nov 2026). M2 plan awaiting approval.**
Source of truth: `claude/FOUNDATION_PROPOSAL.md` in the project (v4, approved). Where this document and the proposal disagree, the proposal wins and this document must be corrected.

## 1. What DESIGN ACADEMY is
A personal, interactive design school for one learner: someone who already produces graphic design, social, branding, advertising and web work, and wants a systematic professional understanding of *why* good design works.

It is a **learning loop**, not a content library:

> **Understand** (lesson) → **See** (lab / visual example) → **Do** (exercise / assignment) → **Get feedback** (quiz / AI critique) → **Track growth** (skills) → next lesson

Every feature must strengthen one of those five steps; otherwise it is out of scope.

## 2. Confirmed decisions
| # | Decision |
|---|---|
| 1 | Personal learning application for **one user**. Commercial expansion is a possible future direction, **not a current requirement**. |
| 2 | **No authentication**: no sign-in, sign-up or user management. |
| 3 | **No multi-user infrastructure, no payments.** No user profiles, no Row Level Security. |
| 4 | **No Supabase initially.** **localStorage is the single source of truth for small settings; IndexedDB holds learning records and images**, both behind a modular **data-access layer**, so Supabase can be added later. |
| 5 | **Modular, extensible architecture** with clean boundaries: content / data access / AI / UI. |
| 6 | **Typography Foundations** is the first subject. |
| 7 | **English** is the initial language. |
| 8 | Claude drafts educational content; **the learner reviews and approves** every lesson before it is published. |
| 9 | **"The Printed Page"** visual direction. |
| 10 | AI uses the **Claude API through secure server-side routes only**; keys never reach browser code; AI features arrive **incrementally**. |

## 3. Guiding principles
1. One learner, built for depth: quality of education over scale.
2. Education over infrastructure: the smallest infrastructure that works.
3. No recurring cost except Claude API usage, which the learner controls.
4. Depth is non-negotiable: every lesson meets the Lesson Quality Standard (CURRICULUM.md).
5. Experiments are central: labs share one framework so many can be built well.
6. Learning works without AI: lessons, labs, quizzes and progress need no API key.
7. Modular, not speculative: build only what is needed now, keep boundaries clean.

## 4. Product areas
| Area | Route | Purpose |
|---|---|---|
| Dashboard | `/` | Continue, next lesson, recent results, skills snapshot |
| Curriculum | `/learn/...` | 10 subjects → modules → lessons |
| Laboratories | `/labs/...` | Full-screen labs (also embedded in lessons) |
| Professor | `/professor` + lesson side panel | AI Teach, Critique, Assign, Assess (incrementally) |
| Studio | `/studio` | Assignments, submissions, critique history |
| Progress | `/progress` | Skills map, quiz history, areas to revisit |
| Reference | `/reference/...` | Visual glossary |
| Settings | `/settings` | Device preferences, backup (export/import), AI usage |
| Design system | `/system` | Living specimen of the app's own design system |

All routes are open; there is no sign-in and no protected area.

## 5. Possible future directions (not planned)
Cloud sync (Supabase), sign-in, deployment, other languages, other authors and commercial use are possible later. None is built or designed now; each would get its own proposal. See PRODUCT_ROADMAP.md → Optional future work.

## 6. Documentation index
| Document | Contents |
|---|---|
| PROJECT_OVERVIEW.md | This document: purpose, decisions, principles |
| PRODUCT_ROADMAP.md | Milestones, status, MVP scope |
| CURRICULUM.md | Subjects, lesson methodology, quality standard, Typography plan |
| DESIGN_SYSTEM.md | Printed Page direction, tokens, components, accessibility |
| TECHNICAL_ARCHITECTURE.md | Stack, structure, data-access layer, AI security, quality checks |
| DEVELOPMENT_LOG.md | Dated record of milestones, decisions and known limitations |
| milestones/M1_PLAN.md, M2_PLAN.md | Milestone plans and acceptance criteria |
