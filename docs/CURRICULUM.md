# DESIGN ACADEMY — Curriculum

Last updated: 24 Nov 2026 · Based on Foundation Proposal v4 (approved)

## 1. Structure
```
Subject (10) → Module [foundation | intermediate | advanced] → Lesson
Lesson = 9 required sections + skills[] + prerequisites[] + labs[] + quiz + exercise + references[] + status
```
- **Skills** (IDs like `typo.spacing.kerning`) are the unit of progress. Evidence comes from quizzes, lab challenges and critiqued exercises.
- **Status workflow:** `draft` → `in review` → `approved`. Claude drafts; the learner reviews and approves. Anything not `approved` displays a "Draft — pending review" banner.
- Lessons are MDX files in `content/curriculum/` (from M2).

## 2. Lesson methodology (9 required sections)
| # | Section | Component |
|---|---|---|
| 1 | Concept introduction | `<Concept>` |
| 2 | Clear and detailed explanation | `<Explanation>` |
| 3 | Visual examples | `<Examples>` |
| 4 | Professional applications | `<InPractice>` |
| 5 | Common mistakes | `<CommonMistakes>` |
| 6 | Interactive demonstration | `<Lab>` (or "not applicable" with a written reason) |
| 7 | Practical exercise | `<Exercise>` |
| 8 | Knowledge assessment | `<Assessment>` |
| 9 | Key takeaways | `<Takeaways>` |

Supporting components: `<Claim type="principle|convention|preference">`, `<Compare good bad>`, `<Term>`. An automated content check enforces the structure. (The `ClaimTag` and `Callout` components that render claims already exist in the design system, built in M1.)

## 3. Claim types
| Type | Meaning | Example |
|---|---|---|
| `principle` | Well established, broadly evidenced | Elements close together are read as a group |
| `convention` | Industry norm; depends on context | ~45–75 characters per line for body text |
| `preference` | Taste, style or one school of thought | A preference for flush-left over justified text in editorial work |

Lessons and the AI Professor use the same three labels. Conventions are never taught as laws.

## 4. Lesson Quality Standard
| Element | Minimum |
|---|---|
| Explanation | The *why* as well as the *what*; correct terminology with definitions; history where it explains the convention |
| Visual examples | ≥ 4 original specimens, incl. ≥ 2 good/poor comparisons with explanation |
| Professional application | ≥ 2 real-world scenarios showing how professionals decide |
| Common mistakes | ≥ 4, each with cause and fix |
| Interactive demonstration | ≥ 1 lab preset (or "not applicable" with reason) |
| Practical exercise | Brief with deliverable and evaluation criteria |
| Assessment | 8–12 questions incl. visual questions, each with explained answer |
| Takeaways | 5–8 points, each with claim type |
| Accuracy | Checked against established references (e.g. Bringhurst, Lupton, Müller-Brockmann, foundry documentation), listed in the lesson |
| Review | Learner approval before publishing |

All example images are original SVG/HTML specimens. Copyrighted posters and logos are not reproduced; well-known work is described and discussed.

## 5. The ten subjects
| # | Subject | Topics | Status |
|---|---|---|---|
| 1 | Typography | Anatomy, classification, families & weights, kerning/tracking, leading, pairing, hierarchy, optical alignment, readability & legibility, responsive type | **First subject (MVP: Module 1)** |
| 2 | Spacing & Grid Systems | 4/8-pt systems, spacing scales & tokens, margins/padding, negative space, baseline/column/modular grids, gutters, optical spacing | Proposed next |
| 3 | Layout & Composition | Alignment, balance, proportion, visual weight & flow, rule of thirds, golden ratio, symmetry, Gestalt | Outline |
| 4 | Colour Theory | HSV, RGB/CMYK/HSL/HEX, relationships, palettes, contrast & accessibility, colour systems, brand colour | Outline |
| 5 | Design Principles | Contrast, hierarchy, repetition, proximity, alignment, unity, rhythm, emphasis, simplicity, consistency | Outline |
| 6 | Branding & Visual Identity | Strategy, logos, type & colour systems, visual language, guidelines, applications | Outline |
| 7 | Professional Graphic Design | Posters, editorial, brochures, flyers, advertising, social, print production, imagery | Outline |
| 8 | UI & Digital Design | Interface type, 8-pt grids, tokens, components, responsive, design systems, accessibility | Outline |
| 9 | Photography & Art Direction | Composition, lighting, perspective, focal length, depth of field, storytelling, moodboards | Outline |
| 10 | Professional Design Thinking | Briefs, research, concepts, rationale, iteration, critique, presentation, portfolio | Outline |

Order after Typography (proposed, revisited after the MVP): Spacing & Grid → Layout & Composition → Colour → Design Principles → Branding → Professional Graphic Design → UI & Digital → Photography & Art Direction → Design Thinking.

## 6. Typography subject plan
| Module | Level | Lessons | When |
|---|---|---|---|
| 1. Typography Foundations | Foundation | 8 (below) | **MVP** |
| 2. Hierarchy & Pairing | Intermediate | Hierarchy · type scales · font pairing · emphasis without clutter | After MVP |
| 3. Detail & Refinement | Intermediate | Optical alignment · numerals, punctuation & special characters · hyphenation & justification | After MVP |
| 4. Typography in Context | Advanced | Responsive typography · screen vs print · display typography & lettering | After MVP |

### Module 1 — Typography Foundations
| # | Lesson | Core content | Lab |
|---|---|---|---|
| 1 | The Language of Type | Typeface vs font vs family, glyphs, points & picas, the em, measuring type | Anatomy Explorer |
| 2 | Anatomy of Letterforms | Baseline, x-height, cap height, ascenders/descenders, counters, apertures, terminals, stress, contrast | Anatomy Explorer |
| 3 | Classifying Typefaces | Old Style, Transitional, Didone, Slab, Grotesque, Neo-grotesque, Geometric, Humanist; classification as convention | Classification Sorter |
| 4 | Families, Weights & Styles | Weights, widths, true italics vs obliques, optical sizes, variable fonts | Weight & Axis Explorer |
| 5 | Kerning, Tracking & Letter-spacing | Metric vs optical kerning, when to adjust, tracking by size, all-caps spacing | Kerning Workbench · Tracking & Leading Lab |
| 6 | Leading & Line Height | Leading vs size, measure and x-height; headings vs body; collisions | Tracking & Leading Lab |
| 7 | Line Length, Alignment & Rag | Measure, flush-left vs justified, rag, rivers, widows and orphans | Measure & Rag Lab |
| 8 | Readability vs Legibility | The difference, influencing factors, testing in real conditions | Legibility Tester |

Ends with a module assessment and a module project (e.g. a one-page editorial piece using only what the module taught).

### Typography Lab suite (M4)
| Lab | Purpose |
|---|---|
| Anatomy Explorer | Labelled letterforms; toggle metric lines |
| Classification Sorter | Compare and sort specimens by structural features |
| Weight & Axis Explorer | Variable font axes; how a family is built |
| Kerning Workbench | Adjust letter pairs; compare with built-in kerning |
| Tracking & Leading Lab | Size, tracking and line height across text roles |
| Measure & Rag Lab | Column width, alignment, live characters-per-line |
| Legibility Tester | Size, x-height, weight, contrast, ambiguous letterforms |

Lab challenges are judged against a common professional range, never presented as a single correct answer.
