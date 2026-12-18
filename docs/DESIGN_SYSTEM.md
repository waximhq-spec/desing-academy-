# DESIGN ACADEMY — Design System: "The Printed Page"

Last updated: 24 Nov 2026 · Status: **v1 implemented in Milestone 1** (awaiting learner review)
Source of truth in code: `src/design-system/tokens.css` (mirrored in `tokens.ts`; a unit test keeps them in sync). Living specimen: `/system`.

## 1. Direction
A premium editorial school, not a SaaS dashboard: the spirit of a well-made design monograph or museum catalogue — calm, precise, confident.

| Principle | In practice |
|---|---|
| Typography leads | Hierarchy from size, weight and space, not boxes, shadows or colour |
| Paper and ink | Warm off-white, near-black text, one signal accent used sparingly |
| Visible structure | 1px hairline rules instead of cards; a real column grid; generous margins |
| Sharp geometry | 0–2px radius; no glassmorphism, gradients or decorative shapes |
| Quiet motion | 150–250ms ease-out, only to explain change; none under reduced motion |
| Self-demonstrating | "Show the system" (button or Shift + G) overlays columns, gutters and the 4px baseline on any page |

**Enforcement.** Tailwind's own defaults are wiped (`--*: initial`), so only these tokens exist as utilities. `npm run check:tokens` fails on arbitrary values (`p-[13px]`), undefined token references, raw colours outside the token files, spacing steps not on the scale, and unknown `text-*` utilities.

## 2. Typography
All SIL Open Font License, self-hosted through `next/font/local` (preloaded, with size-adjusted fallbacks). No request leaves for a font service.

| Role | Typeface | Axes used |
|---|---|---|
| Display & headings | Newsreader | Weight 200–800, optical size 6–72, roman + italic |
| UI & body | Instrument Sans | Weight 400–700, width 75–100, roman + italic |
| Values, specs, code | JetBrains Mono | Weight 100–800 |

**Type scale** — sizes / line heights in px. Values step at breakpoints (not fluid `vw` maths) so every line height stays a multiple of 4px.

| Token | Use | Mobile | ≥768 | ≥1024 | ≥1440 |
|---|---|---|---|---|---|
| `text-display` | Page titles | 40/44 | 49/52 | 61/64 | 80/84 |
| `text-4xl` | Heading 1 | 32/36 | 39/44 | 49/56 | — |
| `text-3xl` | Heading 2 | 28/32 | 31/36 | 39/44 | — |
| `text-2xl` | Heading 3 | 24/28 | 25/32 | 31/36 | — |
| `text-xl` | Heading 4 | 20/24 | — | 25/28 | — |
| `text-lg` | Lead | 18/28 | — | 20/28 | — |
| `text-base` | Body | 16/24 | — | 17/28 | — |
| `text-sm` | Interface | 14/20 | — | — | — |
| `text-xs` | Captions | 12/16 | — | — | — |

- Headings: Newsreader; display and H1 regular weight with −0.02em tracking, H2–H3 medium (−0.01em), H4 semibold.
- **Reading measure: `max-w-measure` = 36rem (576px)**, which gives ≈65 characters per line in 17px Instrument Sans (measured on `/system`, tested at 1024 and 1440px). The v4 proposal's "~680px" would have produced ~77 characters, outside the 60–72 target; the token is defined by characters, not pixels.
- Body line height is 1.5 on mobile (16/24) and 1.65 on desktop (17/28): the nearest 4px-baseline value to the 1.5–1.6 target.

## 3. Colour (approved 24 Nov 2026)
| Token | Value | Use | Verified contrast |
|---|---|---|---|
| `paper` | `#F6F4EF` | Page background | — |
| `paper-raised` | `#FFFFFF` | Lab canvases, inputs | — |
| `ink` | `#151515` | Primary text | 16.61:1 on paper |
| `ink-muted` | `#5C5A55` | Secondary text | 6.26:1 on paper |
| `rule` | `#D9D5CC` | Decorative hairlines only | (decorative) |
| `rule-strong` | `#86817A` | Input borders, control outlines | 3.52:1 on paper |
| `accent` | `#C13F24` | Active state, links, focus; sparingly | 4.77:1 on paper |
| `on-accent` | `#FFFFFF` | Text on accent fills | 5.24:1 on accent |
| `positive` | `#3F6B4A` | Success | 5.59:1 |
| `caution` | `#8A6416` | Warning | 4.88:1 |
| `critical` | `#A32B23` | Error | 6.53:1 |

Every permitted foreground/background pair is listed in `tokens.ts` (`contrastPairs`) with its WCAG 2.2 AA requirement, tested in unit tests and recomputed live from the stylesheet on `/system`. Colour never carries meaning alone.

## 4. Spacing
4px base, 8px rhythm. Only these steps exist: `1=4 · 2=8 · 3=12 · 4=16 · 6=24 · 8=32 · 12=48 · 16=64 · 24=96 · 32=128` (plus `0` and `px`).

## 5. Grid & layout
| Breakpoint | From | Columns | Gutter | Margin |
|---|---|---|---|---|
| Mobile | 0 | 4 | 16 | 16 |
| Tablet | 768 | 8 | 20 | 32 |
| Desktop | 1024 | 12 | 24 | 48 |
| Wide | 1440 | 12 | 24 | 48 (content max 1344) |

Utilities: `page-container` (max width + margins) and `page-grid` (columns + gutter), both driven by the same CSS variables the overlay uses. Layout uses logical properties.

Page pattern: a display title and lead set on the grid, closed by an ink rule; sections open with an ink rule and put their title in a 3-column margin (desktop) beside a 9-column body.

## 6. Shape, line, elevation, motion
- Radius: `rounded-none` (0) default; `rounded-sm` (2px) for small controls.
- Lines: 1px `rule` hairlines; 1px `ink` rules open sections; 2px `accent` marks the current item only.
- Elevation: `shadow-float` on dialogs and toasts only.
- Motion: `--duration-fast` 150ms, `--duration-base` 200ms, `--duration-slow` 250ms; `ease-standard` = `cubic-bezier(0.2, 0, 0, 1)`; all zero under `prefers-reduced-motion` (tested).

## 7. Components (implemented)
| Component | Notes |
|---|---|
| Text, Kbd | Variants body, lead, small, caption, mono; `measure` limits line length |
| Heading | Levels display, 1–4 |
| Stack, Cluster, Grid, Rule | Spacing limited to the scale; Rule weights hairline / strong / accent |
| Button | primary, secondary, quiet · md (44px) / sm |
| Link, ExternalLink | Accent underline; hover thickens |
| Field, Input | Label, hint and error wired via `aria-describedby` / `aria-invalid` |
| Slider | Native range, live mono readout, `aria-valuetext` |
| SegmentedControl | Native radios in a fieldset; arrow keys |
| Tag, ClaimTag | Claim types by shape: solid = principle, half = convention, open = preference |
| Callout | note / claim / caution, marked by a margin rule, not a box |
| Tabs | WAI-ARIA tabs, automatic activation |
| Dialog | Native `<dialog>`; Escape closes; focus returns to the opener |
| Toast | Polite live region; auto-dismiss 5s |
| Skeleton | `role=status` with hidden label |

States: real `:hover`, `:focus-visible`, `:active` and forced `data-state` share one custom variant (`is-hover:` etc.), so `/system` shows every state with the same CSS the app uses.

## 8. Accessibility baseline (tested)
WCAG 2.2 AA: axe reports zero violations on every route at four widths; 2px accent focus outline with 2px offset on every interactive element; skip link; one H1 per page; landmarks; ≥24px targets (primary controls 44px); reduced motion; no horizontal scrolling at 360px.
