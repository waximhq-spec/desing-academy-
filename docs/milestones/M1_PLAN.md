# Milestone 1 — Application Foundation & Printed Page Design System

Status: **✅ COMPLETE — approved by the learner on 24 Nov 2026**
Size: M (≈ 2–3 working sessions)
Depends on: M0 (approved)

Approved with: colour changes (accent `#C13F24`, `rule-strong` `#86817A`); decisions A1–A7; review via **Option A (private preview + screenshots at 360/768/1024/1440) + Option C (private GitHub repository as permanent home, set-up confirmed with the learner before any push)**; storage clarification (localStorage is the single source of truth for small settings; IndexedDB only for learning records and images).

## 1. Objective
Create a working, tested application skeleton whose every pixel already follows the Printed Page design system, plus a `/system` specimen page where you can review the design system as a real interface before any educational content is built.

**At the end of M1 you can:** open the app, move through every area of the navigation, see the full design system on `/system`, toggle "Show the system" to see the grid and baseline on any page, and export/import a backup. **You cannot yet** read lessons, use labs, take quizzes or use AI (M2+).

## 2. Deliverables
| # | Deliverable | What it is |
|---|---|---|
| D1 | Project scaffold | Next.js (App Router, latest stable, pinned), TypeScript strict, Tailwind CSS v4, ESLint, Prettier, `src/` layout per TECHNICAL_ARCHITECTURE.md |
| D2 | Design tokens | `tokens.css` (Tailwind `@theme`: colour, type scale, spacing, grid, radius, motion, breakpoints) and `tokens.ts` (same values, typed). Tailwind's default palette and spacing are **switched off**, so only our tokens exist |
| D3 | Fonts | Newsreader, Instrument Sans, JetBrains Mono as self-hosted variable woff2 files via `next/font/local`, with licence files. No requests to font services at runtime |
| D4 | Core components | Text, Heading, Stack, Cluster, Grid, Rule, Button, Link, Field, Input, Slider, Segmented control, Callout, Tag (incl. claim types), Tabs, Dialog, Toast, Skeleton, focus ring. All states, keyboard operable |
| D5 | App shell & navigation | Header with wordmark, primary navigation for all 8 areas, skip link, landmarks, responsive. Each future area is a real route showing a designed "arrives in M_" page explaining what it will contain |
| D6 | `/system` specimen page | The living design system (see §5) |
| D7 | "Show the system" overlay | Global toggle (header button + keyboard shortcut) that overlays columns, gutters and 4px baseline on any page; state stored in **localStorage settings** via the data layer |
| D8 | Local data-access layer | **Settings module:** localStorage is the **single source of truth for small settings** — one key, `da.settings`, Zod-validated, with defaults and cross-tab sync. **Records module:** IndexedDB infrastructure for learning records and images only — database open/upgrade helper, migration list, generic record helpers (`id`, timestamps, `schemaVersion`). **M1 creates no IndexedDB collections**; each later milestone adds the collections it needs. Persistent-storage request |
| D9 | Settings → Backup | Real Export (JSON download containing settings + all IndexedDB collections, currently none) and Import (Zod-validated before anything is written, with confirm dialog and clear error messages). Last-backup date shown |
| D10 | Quality tooling | `npm run check` = types + lint + format + token check + unit tests + Playwright e2e + axe accessibility scan of every route. `.githooks/pre-commit` for fast checks |
| D11 | Docs | DESIGN_SYSTEM.md updated to "implemented", TECHNICAL_ARCHITECTURE.md updated with any changes, DEVELOPMENT_LOG entry, README (install, run, check) |

## 3. Architectural decisions (approved)
| # | Decision |
|---|---|
| A1 | Tailwind's default colours and spacing switched off; only our tokens exist |
| A2 | No component library; native `<dialog>`; Tabs, Segmented control, Toast follow WAI-ARIA patterns |
| A3 | Fonts from `@fontsource-variable/*` copied into the repo, loaded with `next/font/local` |
| A4 | Token check script instead of an ESLint Tailwind plugin |
| A5 | Git hook via `core.hooksPath` instead of Husky |
| A6 | Colour corrections: accent `#C13F24`, new `rule-strong` `#86817A` |
| A7 | Automated WCAG contrast tests for every approved token pair |
| A8 | **localStorage = single source of truth for small settings; IndexedDB = learning records and images only** |

## 4. Dependencies (complete list)
**Runtime:** `next`, `react`, `react-dom`, `idb`, `zod`
**Development:** `typescript`, `@types/*`, `tailwindcss`, `@tailwindcss/postcss`, `eslint`, `eslint-config-next`, `prettier`, `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@playwright/test`, `@axe-core/playwright`, `fake-indexeddb`, `tsx`, `@fontsource-variable/newsreader`, `@fontsource-variable/instrument-sans`, `@fontsource-variable/jetbrains-mono` (font source files only)

## 5. The `/system` specimen page
1. **Principles** — the six Printed Page principles, each shown, not just stated.
2. **Typography** — three typefaces; the full type scale with token, size, line height; a body sample at the reading measure with measured characters-per-line.
3. **Colour** — every token with name, hex, role and **live-computed contrast ratio** with AA pass/fail.
4. **Spacing** — the scale drawn to size.
5. **Grid** — columns, gutters and margins at the current breakpoint.
6. **Components** — every component in every state, with usage guidance.
7. **Motion** — the three durations and easing (static under reduced motion).
8. **Accessibility** — focus ring, target sizes, keyboard map.

## 6. File structure created in M1
```
design-academy/
├─ README.md
├─ package.json  tsconfig.json  next.config.ts  postcss.config.mjs
├─ eslint.config.mjs  .prettierrc  playwright.config.ts  vitest.config.ts
├─ .env.example  .gitignore  .githooks/pre-commit
├─ docs/
├─ scripts/check-tokens.ts
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx  globals.css  not-found.tsx
│  │  └─ (main)/
│  │     ├─ layout.tsx  page.tsx
│  │     ├─ learn/  labs/  professor/  studio/  progress/  reference/  settings/  system/
│  ├─ design-system/
│  │  ├─ tokens.css  tokens.ts
│  │  ├─ fonts/                     # woff2 + OFL licences + fonts.ts
│  │  └─ components/
│  ├─ features/
│  │  ├─ shell/  system-overlay/  system-specimen/  backup/
│  ├─ lib/
│  │  ├─ data/
│  │  │  ├─ settings.ts             # localStorage — small settings (single source of truth)
│  │  │  ├─ records.ts              # IndexedDB — open/upgrade, migrations, record helpers
│  │  │  ├─ backup.ts               # export/import + Zod schema
│  │  │  ├─ storage.ts              # persistent-storage request/estimate
│  │  │  └─ index.ts                # the only entry point features use
│  │  └─ utils/contrast.ts
│  └─ strings/en.ts
└─ tests/{unit,e2e}/
```

## 7. Acceptance criteria
**Foundation**
1. `npm install` then `npm run dev` starts the app with no errors or warnings in the terminal or browser console.
2. `npm run build` succeeds; TypeScript strict mode has zero errors.
3. `npm run check` passes completely.

**Design system**
4. Every colour, size, spacing, radius and duration comes from a token; the token check finds zero arbitrary values or raw colours outside token files.
5. All approved text/background pairs meet WCAG 2.2 AA, proven by the contrast unit test.
6. The three fonts load from local files (no network requests to external font hosts) with no visible fallback flash on reload.
7. `/system` shows all eight sections in §5, with every component in every state.
8. Body text on `/system` sits within the 60–72 character measure at desktop width.

**Shell & navigation**
9. All 8 areas plus `/system` are reachable from navigation; the current area is clearly indicated; unknown URLs show a designed 404.
10. Layout works at 360px, 768px, 1024px and 1440px with no horizontal scrolling; verified by Playwright screenshots at each width.
11. Everything is keyboard operable: skip link works, focus is always visible, Dialog traps and returns focus, Escape closes it.
12. axe reports zero violations on every route.
13. Reduced-motion preference disables transitions.

**Overlay**
14. "Show the system" toggles via button and keyboard shortcut, displays columns/gutters/baseline matching the current breakpoint, and survives a page reload.

**Data layer & backup**
15. No file outside `lib/data` touches `localStorage` or `indexedDB` (checked by a test). Settings exist only in localStorage; IndexedDB contains no settings.
16. Export downloads a valid JSON file; Import of that file restores settings; Import of an invalid file is rejected with a clear message and changes nothing.
17. Persistent storage is requested; the result is shown in Settings.

**Scope**
18. No authentication, user profiles, Supabase, AI, MDX/lesson content or lab code exists in the codebase.

**Review**
19. You review the real interface and `/system`, and approve the design before M2 begins.

## 8. Out of scope for M1
Lesson content and MDX pipeline (M2), dashboard logic (M2), labs (M4), quizzes and progress (M5), AI and API routes (M6+), dark mode, any authentication or cloud storage.

## 9. Review & code home (decided)
- **Preview (Option A):** the built app is published as a private preview page, plus Playwright screenshots at 360, 768, 1024 and 1440px.
- **Code home (Option C):** a private GitHub repository. Nothing is pushed until the repository set-up and access are confirmed with you.
