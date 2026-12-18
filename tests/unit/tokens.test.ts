import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { breakpoints, colors, contrastPairs, measure, requiredRatio, spacing, typeScale } from "@/design-system/tokens";
import { contrastRatio, formatRatio } from "@/lib/utils/contrast";

const css = readFileSync(join(__dirname, "../../src/design-system/tokens.css"), "utf8");

function cssVar(name: string, scope = css): string | undefined {
  return scope
    .match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]
    ?.replace(/\/\*.*\*\//, "")
    .trim();
}

/** Variables declared inside the `@media (min-width: Nrem)` block, or the base :root block. */
function block(minWidthRem?: number): string {
  if (minWidthRem === undefined) return css.slice(css.indexOf(":root {"), css.indexOf("@media"));
  const start = css.indexOf(`@media (min-width: ${minWidthRem}rem)`);
  return css.slice(start, css.indexOf("@media", start + 10));
}

const rem = (v: string) => (v.endsWith("rem") ? parseFloat(v) * 16 : parseFloat(v));

describe("contrast (WCAG 2.2)", () => {
  it("computes the known extremes", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });

  it("rounds displayed ratios down, so a pass is never a rounding artefact", () => {
    expect(formatRatio(4.4999)).toBe("4.49:1");
  });

  it.each(contrastPairs.map((p) => [p.fg, p.bg, p.requirement] as const))(
    "%s on %s meets its %s requirement",
    (fg, bg, requirement) => {
      const ratio = contrastRatio(colors[fg].value, colors[bg].value);
      expect(ratio).toBeGreaterThanOrEqual(requiredRatio[requirement]);
    },
  );

  it("uses the approved corrected accent and strong rule", () => {
    expect(colors.accent.value).toBe("#C13F24");
    expect(colors["rule-strong"].value).toBe("#86817A");
  });
});

describe("tokens.ts mirrors tokens.css", () => {
  it.each(Object.entries(colors))("colour %s", (name, { value }) => {
    expect(cssVar(`--color-${name}`)?.toUpperCase()).toBe(value.toUpperCase());
  });

  it.each(Object.entries(spacing))("spacing step %s = %ipx", (step, px) => {
    expect(rem(cssVar(`--spacing-${step}`)!)).toBe(px);
  });

  it("breakpoints", () => {
    expect(rem(cssVar("--breakpoint-md")!)).toBe(breakpoints.md);
    expect(rem(cssVar("--breakpoint-lg")!)).toBe(breakpoints.lg);
    expect(rem(cssVar("--breakpoint-xl")!)).toBe(breakpoints.xl);
  });

  it("reading measure", () => {
    expect(parseFloat(cssVar("--container-measure")!)).toBe(measure.rem);
  });

  it("type scale sizes and line heights at every breakpoint", () => {
    const scopes = { base: block(), md: block(48), lg: block(64), xl: block(90) } as const;
    for (const step of typeScale) {
      for (const [bp, pair] of Object.entries(step.sizes)) {
        const scope = scopes[bp as keyof typeof scopes];
        if (["xs", "sm"].includes(step.token)) {
          expect(rem(cssVar(`--text-${step.token}`)!)).toBe(pair![0]);
          expect(rem(cssVar(`--text-${step.token}--line-height`)!)).toBe(pair![1]);
          continue;
        }
        expect(rem(cssVar(`--fs-${step.token}`, scope)!), `${step.token} size @${bp}`).toBe(pair![0]);
        expect(rem(cssVar(`--lh-${step.token}`, scope)!), `${step.token} line height @${bp}`).toBe(pair![1]);
      }
    }
  });

  it("every line height sits on the 4px baseline", () => {
    for (const step of typeScale) {
      for (const pair of Object.values(step.sizes)) expect(pair![1] % 4, step.token).toBe(0);
    }
  });

  it("Tailwind defaults are wiped so only tokens exist", () => {
    expect(css).toMatch(/@theme\s*{\s*--\*:\s*initial;/);
  });
});
