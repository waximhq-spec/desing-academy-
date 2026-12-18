# Design Academy

A personal, interactive school of professional graphic design. Local-first: no account, no server database. Your progress is stored in this browser.

Built with Next.js (App Router), TypeScript (strict) and Tailwind CSS, on the **Printed Page** design system.

## Requirements

- Node.js 22 or later
- For end-to-end tests: Playwright's Chromium (`npx playwright install chromium`), or an installed Chrome via `PLAYWRIGHT_CHROMIUM_PATH`

## Run it

```bash
npm install        # also enables the git pre-commit hook
npm run dev        # http://localhost:3000
```

Production build: `npm run build && npm run start`.

## Check it

| Command                | What it does                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm run check`        | Everything: types, lint, formatting, token check, unit tests, build, end-to-end and accessibility tests       |
| `npm run check:fast`   | Everything except the build and browser tests (runs before each commit)                                       |
| `npm run check:tokens` | Fails on any off-system value: arbitrary Tailwind values, raw colours, spacing steps not on the scale         |
| `npm run test`         | Unit tests (Vitest)                                                                                           |
| `npm run test:e2e`     | Browser tests at 360 / 768 / 1024 / 1440 px with axe accessibility scans; screenshots saved to `screenshots/` |

## Review preview

`node scripts/build-preview.mjs` writes a static, relocatable copy of the app to `preview/` for the private review link. It is a review tool only; the real app is `npm run dev` / `npm start`.

## Where things are

| Path                 | Contents                                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------------------------- |
| `src/design-system/` | Tokens (`tokens.css` is the source of truth; `tokens.ts` mirrors it), fonts, components                     |
| `src/features/`      | Shell, system overlay, `/system` specimen, backup                                                           |
| `src/lib/data/`      | The only code that touches browser storage: settings in localStorage, learning records in IndexedDB, backup |
| `src/strings/en.ts`  | All interface text                                                                                          |
| `docs/`              | Project overview, roadmap, curriculum, design system, technical architecture, development log               |

## Environment

No variables are needed until Milestone 6. See `.env.example`; real values go in `.env.local`, which is never committed.
