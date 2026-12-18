/**
 * All interface text, in English, in one place.
 * (Lesson content lives in /content from M2, not here.)
 */

export const site = {
  name: "Design Academy",
  tagline: "A school of professional graphic design",
  description:
    "A personal, interactive school of graphic design: typography, spacing, layout, colour and the reasoning behind them.",
  skipLink: "Skip to content",
  menu: "Menu",
  closeMenu: "Close menu",
  footer: "Design Academy · Printed Page design system · Milestone 1",
} as const;

export type AreaId =
  "home" | "learn" | "labs" | "professor" | "studio" | "progress" | "reference" | "settings" | "system";

export type Area = {
  id: AreaId;
  href: string;
  label: string;
  title: string;
  lead: string;
  milestone?: string;
  arrives?: string;
  includes?: readonly string[];
  group: "primary" | "utility";
};

export const areas: readonly Area[] = [
  {
    id: "home",
    href: "/",
    label: "Dashboard",
    title: "Design Academy",
    lead: "A school for learning why professional design works, not only how to make it.",
    group: "primary",
  },
  {
    id: "learn",
    href: "/learn",
    label: "Learn",
    title: "Curriculum",
    lead: "Ten subjects, taught progressively from first principles to professional practice. Each lesson explains the reasoning, shows it, lets you test it and asks you to apply it.",
    milestone: "M2",
    arrives: "Milestone 2",
    includes: [
      "A map of all ten subjects, modules and lessons",
      "Lesson pages built on the nine-part teaching structure",
      "Labels that separate principles, conventions and preferences",
      "Typography Foundations, the first module, from Milestone 3",
    ],
    group: "primary",
  },
  {
    id: "labs",
    href: "/labs",
    label: "Labs",
    title: "Laboratories",
    lead: "Instruments for testing design decisions directly: change one variable, measure the result, and compare it with what you had before.",
    milestone: "M4",
    arrives: "Milestone 4",
    includes: [
      "Seven typography labs: anatomy, classification, weight and axes, kerning, tracking and leading, measure and rag, legibility",
      "Live measurements with an explanation of what changed",
      "Before-and-after comparison",
      "Challenges judged against a professional range, never a single right answer",
    ],
    group: "primary",
  },
  {
    id: "professor",
    href: "/professor",
    label: "Professor",
    title: "The Professor",
    lead: "An AI tutor that teaches, critiques your work and sets assignments. It explains its reasoning and says plainly when something is a matter of taste.",
    milestone: "M6",
    arrives: "Milestone 6 (Teach), 7 (Critique), 8 (Assign and Assess)",
    includes: [
      "Teach: questions answered in the context of the lesson you are reading",
      "Critique: structured feedback on your uploaded work, with no false scores",
      "Assign and Assess: practical briefs and reasoned assessment",
      "Runs through a secure server route; works only once an API key is configured",
    ],
    group: "primary",
  },
  {
    id: "studio",
    href: "/studio",
    label: "Studio",
    title: "Studio",
    lead: "Where practice happens: briefs to work on, the work you submit, and the critique it received.",
    milestone: "M8",
    arrives: "Milestone 8",
    includes: [
      "Curated exercises from each lesson",
      "Assignments written for your current level",
      "Your submissions and their critique history",
      "The Typography Foundations module project",
    ],
    group: "primary",
  },
  {
    id: "progress",
    href: "/progress",
    label: "Progress",
    title: "Progress",
    lead: "A record of what you can do, built from evidence: quiz answers, lab challenges and critiqued work.",
    milestone: "M5",
    arrives: "Milestone 5",
    includes: [
      "A skills map across the ten subjects",
      "Quiz and assessment history with explained answers",
      "Areas worth revisiting",
      "All saved on this device",
    ],
    group: "primary",
  },
  {
    id: "reference",
    href: "/reference",
    label: "Reference",
    title: "Reference",
    lead: "A visual glossary of design terms, each defined precisely and shown rather than only described.",
    milestone: "M2",
    arrives: "Milestone 2 (structure), Milestone 3 (typography terms)",
    includes: [
      "Around forty typography terms with drawn examples",
      "Linked from every lesson where a term first appears",
      "Distinctions that are easily confused, set side by side",
    ],
    group: "primary",
  },
  {
    id: "system",
    href: "/system",
    label: "System",
    title: "The design system",
    lead: "The Printed Page: the typefaces, colours, spacing, grid and components this school is built with, shown as working parts.",
    group: "utility",
  },
  {
    id: "settings",
    href: "/settings",
    label: "Settings",
    title: "Settings",
    lead: "Preferences and backups for this device. There is no account: everything is stored in this browser.",
    group: "utility",
  },
] as const;

export const comingSoon = {
  arrivesLabel: "Arrives in",
  includesTitle: "What you will find here",
  notYet: "This area is not built yet. The plan for it is below.",
} as const;

export const subjects = [
  { name: "Typography", note: "First subject. Foundations module in Milestones 2–5." },
  { name: "Spacing and grid systems", note: "Planned next" },
  { name: "Layout and composition", note: "Outline" },
  { name: "Colour theory", note: "Outline" },
  { name: "Design principles", note: "Outline" },
  { name: "Branding and visual identity", note: "Outline" },
  { name: "Professional graphic design", note: "Outline" },
  { name: "UI and digital design", note: "Outline" },
  { name: "Photography and art direction", note: "Outline" },
  { name: "Professional design thinking", note: "Outline" },
] as const;

export const overlay = {
  show: "Show the system",
  hide: "Hide the system",
  short: "Grid",
  shortcutHint: "Shift + G",
  legend: (columns: number, gutter: number, margin: number) =>
    `${columns} columns · ${gutter} px gutter · ${margin} px margin · 4 px baseline`,
} as const;

export const settingsText = {
  displayTitle: "Display",
  overlayLabel: "Show the system overlay",
  overlayHint: "Draws the column grid and 4 px baseline over every page. Shortcut: Shift + G.",
  backupTitle: "Backup",
  backupLead:
    "Your progress is stored only in this browser. Clearing browser data erases it, so export a backup from time to time.",
  exportButton: "Export backup",
  copyButton: "Copy backup to clipboard",
  importButton: "Import backup…",
  lastBackup: "Last backup",
  never: "Never",
  importConfirmTitle: "Replace data from this backup?",
  importConfirmBody:
    "Importing replaces the settings and learning records on this device with the contents of the file. This cannot be undone.",
  importConfirm: "Replace and import",
  cancel: "Cancel",
  exported: "Backup exported.",
  copied: "Backup copied to the clipboard.",
  copyFailed: "The clipboard is not available here. Use Export backup instead.",
  imported: "Backup imported.",
  storageTitle: "Storage",
  persistentLabel: "Persistent storage",
  persistentGranted: "Granted: the browser will not clear this data automatically.",
  persistentDenied: "Not granted: the browser may clear this data under storage pressure. Export backups regularly.",
  persistentUnavailable: "Not available in this browser.",
  usageLabel: "Space used",
} as const;

export const notFound = {
  title: "Page not found",
  lead: "There is no page at this address. It may arrive in a later milestone, or the link may be mistyped.",
  back: "Return to the dashboard",
} as const;

export const lessonText = {
  situation: "Situation",
  decision: "Decision",
  whyItHappens: "Why it happens",
  fix: "Fix",
  objective: "Objective",
  deliverable: "Deliverable",
  criteria: "Criteria",
  weaker: "Weaker",
  stronger: "Stronger",
  laboratory: "Laboratory",
  arrivesIn: (milestone: string) => `Arrives in ${milestone}`,
  preset: "Preset",
  selfCheckIntro:
    "Choose an answer, then reveal the explanation. Nothing here is scored or saved; graded quizzes arrive in Milestone 5.",
  question: (n: number, total: number) => `Question ${n} of ${total}`,
  showAnswer: "Show answer",
  hideAnswer: "Hide answer",
  answerIs: "Answer:",
  yourAnswerMatches: "Your answer matches.",
  yourAnswerDiffers: "Not quite.",
  true: "True",
  false: "False",
  definitionOf: (term: string) => `${term}:`,
} as const;
