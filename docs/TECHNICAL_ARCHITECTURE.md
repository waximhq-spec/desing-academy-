# DESIGN ACADEMY — Technical Architecture

Last updated: 24 Nov 2026 (M1 built) · Based on Foundation Proposal v4 (approved) · Storage clarification approved 24 Nov 2026

## 1. Overview
A single local Next.js application for one learner. No sign-in, no hosted database, no deployment. The only server-side feature is the AI route (from M6); everything else runs in the browser.

```
┌──────────────────────── Browser ────────────────────────┐
│  UI (app/ + features/ + design-system/)                 │
│        │                                                │
│        ▼                                                │
│  Data-access layer (lib/data)                           │
│        ├─ localStorage → small settings (single source) │
│        └─ IndexedDB    → learning records, images       │
└────────┬────────────────────────────────────────────────┘
         │ from M6 only: fetch /api/professor/[mode]
         ▼
  Next.js server route (lib/ai, server-only) ──► Claude API
```

## 2. Stack
| Layer | Choice |
|---|---|
| Framework | Next.js (App Router), latest stable, versions pinned |
| Language | TypeScript, `strict: true` |
| Styling | Tailwind CSS v4; tokens as CSS variables (`@theme`); Tailwind default colours and spacing disabled |
| Content | MDX via `@next/mdx`, with Zod-validated JSON metadata beside each lesson (no frontmatter; decision D2) |
| Local data | localStorage for small settings; IndexedDB via `idb` for learning records and images |
| AI | Claude API via official SDK, server-only (from M6) |
| Validation | Zod |
| Testing | Vitest, Testing Library, Playwright, axe-core |
| Quality | ESLint, Prettier, type check, token check, content check (M2+) → `npm run check` |
| Run | Locally: `npm run dev` / `npm run build && npm run start` |

**Not used initially:** authentication, user profiles, Supabase or any hosted database, payments, analytics, CMS, CI service, hosting.
**Dependency policy:** no component, animation or state-management libraries unless a clear need is shown and approved.

## 3. Folder structure (target)
```
design-academy/
├─ docs/
├─ content/                       # from M2
│  ├─ curriculum/<subject>/<NN-module>/<NN-lesson>.mdx
│  ├─ reference/
│  ├─ skills.json
│  └─ rubrics/
├─ src/
│  ├─ app/
│  │  ├─ (main)/                  # app shell; all routes open
│  │  │  ├─ page.tsx              # home / dashboard
│  │  │  ├─ learn/  labs/  professor/  studio/  progress/  reference/  settings/  system/
│  │  └─ api/professor/[mode]/    # AI routes (M6+)
│  ├─ design-system/
│  │  ├─ tokens.css  tokens.ts
│  │  ├─ fonts/
│  │  └─ components/
│  ├─ features/                   # shell, system-overlay, system-specimen, backup, (later: dashboard, curriculum, labs, …)
│  ├─ lib/
│  │  ├─ data/                    # settings (localStorage) + records (IndexedDB) + backup
│  │  ├─ ai/                      # server-only (M6+)
│  │  └─ utils/
│  ├─ strings/                    # English interface text
│  └─ types/
├─ scripts/                       # check-tokens.ts, check-content.ts (M2)
├─ tests/{unit,e2e}/
└─ .githooks/pre-commit           # runs fast checks; no extra dependency
```

## 4. Module boundaries
1. `app/` contains routes and layout composition only.
2. Logic lives in `features/`; visuals in `design-system/`.
3. Features never access IndexedDB or localStorage directly, only `lib/data` (enforced by a test).
4. Features do not import each other's internals; shared code moves to `lib/` or `design-system/`.
5. `lib/ai/` is server-only; importing it from client code fails the build.
6. Layout uses CSS logical properties.

## 5. Data-access layer
```
features ──► lib/data
               ├─ settings  ── localStorage   (small settings; single source of truth)
               ├─ records   ── IndexedDB      (learning records and images)
               └─ backup    ── reads/writes both through the two modules above
             (future, optional: a Supabase implementation of `records`; not built)
```

**Rule: each kind of data has exactly one home.**

| Storage | Holds | Never holds |
|---|---|---|
| **localStorage** — single source of truth for small settings | One key, `da.settings`, containing a Zod-validated JSON object: "Show the system" state, display preferences, last-backup date, schema version. (Where you left off in a lesson is derived from `lessonProgress` records, not stored here — decision D6.) | Learning records, images, anything that grows over time |
| **IndexedDB** — database `design-academy` | Learning records and uploaded images, one object store per collection | Settings |

- Settings are read synchronously, validated on read, and fall back to defaults if missing or invalid (e.g. storage blocked or corrupted).
- Settings changes are broadcast to other open tabs via the `storage` event.

**IndexedDB collections** (each is added by the milestone that first needs it; M1 creates the database infrastructure only, with no collections):
| Collection | Added in |
|---|---|
| `lessonProgress` | M2 |
| `quizAttempts`, `skillEvidence` | M5 |
| `professorThreads`, `professorMessages`, `aiUsage` | M6 |
| `submissions`, `critiques` | M7 |
| `assignments` | M8 |

Every record: `id` (UUID), `createdAt`, `updatedAt`, `schemaVersion`. No user, profile, owner or permission fields; no Row Level Security.

**Backup:** one JSON file `{ format, version, exportedAt, settings, collections: { [name]: records[] } }`. Images base64-encoded (from M7). Import is validated with Zod first and only then applied, so an invalid file changes nothing. Persistent storage requested via `navigator.storage.persist()`; the result is shown in Settings.

**Migrations:** the IndexedDB version increments when a milestone adds or changes a collection; upgrades are registered in one migration list. Records carry `schemaVersion` so older backups can be upgraded on import.

## 6. AI architecture (from M6)
- Browser calls only `/api/professor/[mode]`.
- API key in `.env.local`, read only by server code; never in a `NEXT_PUBLIC_` variable, never sent to the browser, never logged.
- Server validates input (Zod), limits sizes, builds context (mode instructions + rubric + current lesson + skills summary), calls Claude, returns the answer with token/cost counts.
- Structured outputs validated with Zod for Critique, Assign, Assess.
- With no key configured, AI panels show an "AI not configured" state; the rest of the app works.
- Modes arrive incrementally: Teach (M6), Critique (M7), Assign + Assess (M8).

## 6a. Lesson content pipeline (M2)
```
content/registry.ts ── static imports ─► meta.json, quiz.json, figures.tsx, () => import(lesson.mdx)
        │                                        │
        ├─► Zod (src/features/curriculum/schemas.ts) at build time
        └─► <LessonBody>: @next/mdx-compiled MDX + section components (src/mdx-components.tsx)
                           + per-lesson bound components (figures, quiz, glossary, lab)
```
- Lessons are never compiled at runtime; every page is prerendered.
- `npm run check:content` (src/features/curriculum/check.ts) enforces: schemas; the nine sections once each, in order; only ###/#### headings; Quality Standard minimums; terms, figures, skills, labs and prerequisites resolve; quiz rules; registry ⇄ folders; MDX compiles; typographic quotes.
- Test fixtures live in `content/fixtures/` with their own registry, glossary and skills; they never enter the curriculum. The template lesson renders at `/system/lesson`.
- Aliases: `@/*` → `src/*`, `@content/*` → `content/*`.

## 7. Quality & testing
| Check | Tool | From |
|---|---|---|
| Types | `tsc --noEmit` | M1 |
| Lint | ESLint (Next config) | M1 |
| Format | Prettier | M1 |
| Token discipline | `scripts/check-tokens.ts` (no arbitrary Tailwind values or raw colour values outside token files) | M1 |
| Unit | Vitest + Testing Library | M1 |
| Contrast | Unit test computing WCAG ratios for approved token pairs | M1 |
| End-to-end | Playwright | M1 |
| Accessibility | axe-core via Playwright on every route | M1 |
| Content | `scripts/check-content.ts` (`npm run check:content`) | M2 ✅ |

`npm run check` runs all of them. End-to-end tests use Playwright's bundled Chromium, or an installed Chrome via `PLAYWRIGHT_CHROMIUM_PATH`.

## 7a. Review preview
`node scripts/build-preview.mjs` produces `preview/`: a static export (Cache Components off), relative asset paths, `_next/` renamed `assets/`, in-app links turned into page loads of `name.html` files. Used only to publish the private review link; it is not a deployment. A git pre-commit hook (in `.githooks/`, enabled with `git config core.hooksPath .githooks`) runs the fast ones.

## 8. Architecture decision record
| # | Decision | Reason | Date |
|---|---|---|---|
| ADR-1 | Personal-first, local-first; no auth, no Supabase initially | Confirmed product direction; no recurring cost | 24 Nov 2026 |
| ADR-2 | Lessons as MDX in the repo, not a CMS | Interactive components, versioning, no cost | 24 Nov 2026 |
| ADR-3 | Data-access layer in `lib/data` | Contains a future Supabase step to one module | 24 Nov 2026 |
| ADR-4 | AI via server-only routes | Keys never reach the browser | 24 Nov 2026 |
| ADR-5 | Local checks via `npm run check` + git hook instead of CI service | No infrastructure needed | 24 Nov 2026 |
| ADR-6 | Tailwind defaults disabled; only design tokens exist | Off-system values cannot be written | 24 Nov 2026 |
| ADR-7 | No component library; native `<dialog>` + WAI-ARIA patterns | Small component set; zero dependencies | 24 Nov 2026 |
| ADR-8 | Self-hosted fonts via `next/font/local` | No external requests; works offline | 24 Nov 2026 |
| ADR-9 | **localStorage is the single source of truth for small settings; IndexedDB holds only learning records and images** | One home per kind of data; no sync problems between two stores | 24 Nov 2026 |
| ADR-10 | Keep Next.js Cache Components on in the app; switch them off only for the static review preview | They are the framework default going forward; static export does not support them and M1 uses no caching | 24 Nov 2026 |
