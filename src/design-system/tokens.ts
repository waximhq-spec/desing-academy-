/**
 * Typed mirror of tokens.css for code that needs values at runtime
 * (the /system specimen, contrast tests, later the labs).
 * tests/unit/tokens.test.ts fails if this drifts from tokens.css.
 */

export const colors = {
  paper: { value: "#F6F4EF", role: "Page background" },
  "paper-raised": { value: "#FFFFFF", role: "Lab canvases, inputs, raised surfaces" },
  ink: { value: "#151515", role: "Primary text" },
  "ink-muted": { value: "#5C5A55", role: "Secondary text, metadata" },
  rule: { value: "#D9D5CC", role: "Decorative hairlines only" },
  "rule-strong": { value: "#86817A", role: "Input borders, control outlines" },
  accent: { value: "#C13F24", role: "Active state, emphasis, links, focus. Sparingly." },
  "on-accent": { value: "#FFFFFF", role: "Text on accent fills" },
  positive: { value: "#3F6B4A", role: "Success feedback" },
  caution: { value: "#8A6416", role: "Warning feedback" },
  critical: { value: "#A32B23", role: "Error feedback" },
} as const;

export type ColorToken = keyof typeof colors;

/**
 * Every foreground/background pair the interface is allowed to use, with the
 * WCAG 2.2 level it must meet. "text" = 4.5:1, "large" = 3:1 (≥24px or ≥19px bold),
 * "non-text" = 3:1 (UI component boundaries, focus indicators).
 */
export type ContrastRequirement = "text" | "large" | "non-text";

export const contrastPairs: ReadonlyArray<{
  fg: ColorToken;
  bg: ColorToken;
  use: string;
  requirement: ContrastRequirement;
}> = [
  { fg: "ink", bg: "paper", use: "Body text", requirement: "text" },
  { fg: "ink", bg: "paper-raised", use: "Text on raised surfaces", requirement: "text" },
  { fg: "ink-muted", bg: "paper", use: "Secondary text", requirement: "text" },
  { fg: "ink-muted", bg: "paper-raised", use: "Secondary text on raised", requirement: "text" },
  { fg: "accent", bg: "paper", use: "Links, active labels", requirement: "text" },
  { fg: "accent", bg: "paper-raised", use: "Links on raised surfaces", requirement: "text" },
  { fg: "on-accent", bg: "accent", use: "Text on accent fills", requirement: "text" },
  { fg: "paper", bg: "ink", use: "Inverse text (toasts, primary buttons)", requirement: "text" },
  { fg: "positive", bg: "paper", use: "Success messages", requirement: "text" },
  { fg: "caution", bg: "paper", use: "Warning messages", requirement: "text" },
  { fg: "critical", bg: "paper", use: "Error messages", requirement: "text" },
  { fg: "critical", bg: "paper-raised", use: "Field errors", requirement: "text" },
  { fg: "rule-strong", bg: "paper", use: "Input borders", requirement: "non-text" },
  { fg: "rule-strong", bg: "paper-raised", use: "Input borders on raised", requirement: "non-text" },
  { fg: "accent", bg: "paper", use: "Focus ring", requirement: "non-text" },
];

export const requiredRatio: Record<ContrastRequirement, number> = {
  text: 4.5,
  large: 3,
  "non-text": 3,
};

/** Spacing scale: token step → pixels. */
export const spacing = {
  "1": 4,
  "2": 8,
  "3": 12,
  "4": 16,
  "6": 24,
  "8": 32,
  "12": 48,
  "16": 64,
  "24": 96,
  "32": 128,
} as const;

export type Breakpoint = "base" | "md" | "lg" | "xl";

export const breakpoints = { md: 768, lg: 1024, xl: 1440 } as const;

/** Type scale in px: [size, lineHeight] at each breakpoint (inherits from smaller if absent). */
export const typeScale: ReadonlyArray<{
  token: string;
  use: string;
  family: "serif" | "sans";
  sizes: Partial<Record<Breakpoint, readonly [number, number]>>;
}> = [
  {
    token: "display",
    use: "Page titles, specimens",
    family: "serif",
    sizes: { base: [40, 44], md: [49, 52], lg: [61, 64], xl: [80, 84] },
  },
  { token: "4xl", use: "Heading 1", family: "serif", sizes: { base: [32, 36], md: [39, 44], lg: [49, 56] } },
  { token: "3xl", use: "Heading 2", family: "serif", sizes: { base: [28, 32], md: [31, 36], lg: [39, 44] } },
  { token: "2xl", use: "Heading 3", family: "serif", sizes: { base: [24, 28], md: [25, 32], lg: [31, 36] } },
  { token: "xl", use: "Heading 4", family: "serif", sizes: { base: [20, 24], lg: [25, 28] } },
  { token: "lg", use: "Lead paragraph", family: "sans", sizes: { base: [18, 28], lg: [20, 28] } },
  { token: "base", use: "Body text", family: "sans", sizes: { base: [16, 24], lg: [17, 28] } },
  { token: "sm", use: "Interface text, secondary", family: "sans", sizes: { base: [14, 20] } },
  { token: "xs", use: "Captions, metadata", family: "sans", sizes: { base: [12, 16] } },
];

export const grid = {
  base: { columns: 4, gutter: 16, margin: 16 },
  md: { columns: 8, gutter: 20, margin: 32 },
  lg: { columns: 12, gutter: 24, margin: 48 },
  xl: { columns: 12, gutter: 24, margin: 48 },
} as const;

export const measure = { rem: 36, minCharacters: 60, maxCharacters: 72 } as const;
export const pageMaxWidth = 1344;

export const motion = {
  fast: 150,
  base: 200,
  slow: 250,
  easing: "cubic-bezier(0.2, 0, 0, 1)",
} as const;

export const radius = { none: 0, sm: 2 } as const;
export const baseline = 4;
