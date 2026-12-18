/**
 * Token discipline check (`npm run check:tokens`).
 *
 * Fails if source code bypasses the design tokens:
 *   1. arbitrary Tailwind values or variants, e.g. p-[13px], data-[x]:…
 *   2. CSS-variable shorthands that point at an undefined token, e.g. z-(--z-nope)
 *   3. raw colour values (hex, rgb(), hsl()) outside the token files
 *   4. spacing steps that do not exist on the scale, e.g. p-5, w-48
 *   5. text-* utilities that are neither a type size, a colour token nor alignment
 *
 * Tailwind silently ignores a class it cannot build, so rules 4 and 5
 * catch mistakes that would otherwise disappear without a trace.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const TOKENS_CSS = join(ROOT, "src/design-system/tokens.css");

const ALLOWED_RAW_COLOUR_FILES = new Set(["src/design-system/tokens.css", "src/design-system/tokens.ts"]);

const SPACING_STEPS = new Set(["0", "1", "2", "3", "4", "6", "8", "12", "16", "24", "32"]);
const SPACING_UTILITIES = [
  "p",
  "px",
  "py",
  "pt",
  "pb",
  "ps",
  "pe",
  "pl",
  "pr",
  "m",
  "mx",
  "my",
  "mt",
  "mb",
  "ms",
  "me",
  "ml",
  "mr",
  "gap",
  "gap-x",
  "gap-y",
  "space-x",
  "space-y",
  "w",
  "h",
  "size",
  "min-w",
  "min-h",
  "max-w",
  "max-h",
  "inset",
  "inset-x",
  "inset-y",
  "top",
  "bottom",
  "left",
  "right",
  "start",
  "end",
  "scroll-mt",
  "scroll-mb",
  "translate-x",
  "translate-y",
];

export type Violation = { file: string; line: number; rule: string; text: string };

export function definedTokens(css: string): Set<string> {
  return new Set(Array.from(css.matchAll(/(--[a-z0-9-]+)\s*:/gi), (m) => m[1]!));
}

function colourTokens(css: string): Set<string> {
  return new Set(Array.from(css.matchAll(/--color-([a-z0-9-]+)\s*:/gi), (m) => m[1]!));
}

const TEXT_KEYWORDS = new Set([
  "xs",
  "sm",
  "base",
  "lg",
  "xl",
  "2xl",
  "3xl",
  "4xl",
  "display",
  "start",
  "end",
  "center",
  "left",
  "right",
  "justify",
  "wrap",
  "nowrap",
  "balance",
  "pretty",
  "ellipsis",
  "clip",
]);

// A class token begins after whitespace, a quote, a backtick or a variant colon.
const START = String.raw`(?<=^|[\s"'\x60:{(])`;

export function checkSource(file: string, source: string, tokens: Set<string>, colours: Set<string>): Violation[] {
  const out: Violation[] = [];
  const isCss = file.endsWith(".css");
  const lines = source.split("\n");

  lines.forEach((text, index) => {
    const line = index + 1;
    const add = (rule: string) => out.push({ file, line, rule, text: text.trim() });
    const code = text.replace(/\/\/.*$/, "").replace(/\/\*.*?\*\//g, "");

    if (!isCss) {
      if (
        new RegExp(`${START}!?-?[a-z][a-z0-9-]*-\\[[^\\]\\s]*\\]`).test(code) ||
        new RegExp(`${START}\\[[^\\]\\s]+\\]:`).test(code)
      ) {
        add("arbitrary Tailwind value or variant — use a token");
      }
      for (const m of code.matchAll(new RegExp(`${START}-?[a-z][a-z0-9-]*-\\((--[a-z0-9-]+)\\)`, "g"))) {
        if (!tokens.has(m[1]!)) add(`undefined token ${m[1]}`);
      }
      const spacing = new RegExp(`${START}-?(${SPACING_UTILITIES.join("|")})-(\\d+(?:\\.\\d+)?)(?![\\d/.])`, "g");
      for (const m of code.matchAll(spacing)) {
        if (!SPACING_STEPS.has(m[2]!)) add(`spacing step ${m[1]}-${m[2]} is not on the scale`);
      }
      for (const m of code.matchAll(new RegExp(`${START}text-([a-z0-9-]+)(?=[\\s"'\\x60/]|$)`, "g"))) {
        const value = m[1]!;
        if (!TEXT_KEYWORDS.has(value) && !colours.has(value)) add(`unknown utility text-${value}`);
      }
    }

    if (!ALLOWED_RAW_COLOUR_FILES.has(file)) {
      if (/#[0-9a-fA-F]{3,8}\b/.test(code) && /["'`(:\s]#[0-9a-fA-F]{3,8}\b/.test(code))
        add("raw hex colour — use a colour token");
      if (/\b(rgba?|hsla?|oklch)\(/.test(code)) add("raw colour function — use a colour token");
    }
  });
  return out;
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "fonts" ? [] : walk(path);
    return /\.(tsx?|css)$/.test(name) ? [path] : [];
  });
}

export function run(): Violation[] {
  const css = readFileSync(TOKENS_CSS, "utf8");
  const tokens = definedTokens(css);
  const colours = colourTokens(css);
  return [...walk(join(ROOT, "src")), ...walk(join(ROOT, "content"))].flatMap((path) => {
    const file = relative(ROOT, path);
    return checkSource(file, readFileSync(path, "utf8"), tokens, colours);
  });
}

if (process.argv[1] && import.meta.filename === process.argv[1]) {
  const violations = run();
  if (violations.length === 0) {
    console.log("✓ Token check: no off-system values found.");
  } else {
    for (const v of violations) console.error(`${v.file}:${v.line}  ${v.rule}\n    ${v.text}`);
    console.error(`\n✕ Token check failed: ${violations.length} violation(s).`);
    process.exit(1);
  }
}
