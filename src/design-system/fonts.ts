import localFont from "next/font/local";

/*
 * Self-hosted, open-licensed variable fonts (SIL OFL 1.1, licences beside the files).
 * No request ever leaves for a font service. next/font adds preloading and
 * size-adjusted fallbacks, which minimises layout shift while fonts load.
 */

export const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin-standard-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-latin-standard-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-newsreader",
  display: "swap",
  fallback: ["Iowan Old Style", "Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

export const instrumentSans = localFont({
  src: [
    { path: "./fonts/instrument-sans-latin-standard-normal.woff2", weight: "400 700", style: "normal" },
    { path: "./fonts/instrument-sans-latin-standard-italic.woff2", weight: "400 700", style: "italic" },
  ],
  variable: "--font-instrument-sans",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const jetbrainsMono = localFont({
  src: [{ path: "./fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-jetbrains-mono",
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "monospace"],
  adjustFontFallback: false,
  preload: false,
});

export const fontVariables = [newsreader.variable, instrumentSans.variable, jetbrainsMono.variable].join(" ");
