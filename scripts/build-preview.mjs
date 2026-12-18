/**
 * Builds a static, relocatable copy of the app for the private review preview.
 *
 *   node scripts/build-preview.mjs   →  ./preview/
 *
 * The preview host serves the files from an unknown base path and only
 * guarantees relative URLs, so this script:
 *   1. runs a static export (PREVIEW_EXPORT=1 next build → ./out)
 *   2. rewrites every absolute /_next/… and /icon… URL to a relative one
 *   3. renames _next/ to assets/ (the host reserves names starting with "_")
 *   4. flattens nested pages to the top level (system/lesson.html → system--lesson.html),
 *      so every page shares one relative path to the assets
 *   5. turns in-app links into plain page loads of those .html files
 *      (Next's client router fetches absolute URLs, which the host cannot serve)
 *
 * It is a review tool only. The real app runs with `npm run dev` / `npm start`.
 */
import { execSync } from "node:child_process";
import { cpSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "out");
const PREVIEW = join(ROOT, "preview");

execSync("npx next build", { cwd: ROOT, stdio: "inherit", env: { ...process.env, PREVIEW_EXPORT: "1" } });

rmSync(PREVIEW, { recursive: true, force: true });
cpSync(OUT, PREVIEW, { recursive: true });
rmSync(OUT, { recursive: true, force: true });

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });

// Flatten nested pages: a/b.html → a--b.html ("--" never occurs in a route slug).
for (const path of files(PREVIEW)) {
  const rel = relative(PREVIEW, path);
  if (!rel.endsWith(".html") || !rel.includes("/") || rel.startsWith("_next/")) continue;
  renameSync(path, join(PREVIEW, rel.replaceAll("/", "--")));
}
const pages = readdirSync(PREVIEW).filter((name) => name.endsWith(".html"));

// Injected into the JavaScript chunks (not the HTML, which React hydrates and must
// stay identical). Runs once, before React handles any click:
//  - in-app links become full page loads of sibling .html files;
//  - the router's prefetches (absolute URLs outside the preview folder) are skipped.
const navigationShim = `;(function(){if(typeof window==="undefined"||window.__daPreview)return;window.__daPreview=1;function t(h){if(h==="/")return"index.html";var m=h.match(/^\\/([a-z0-9-]+(?:\\/[a-z0-9-]+)*)(#.*)?$/);if(!m)return null;return m[1].split("/").join("--")+".html"+(m[2]||"")}window.addEventListener("click",function(e){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;var to=t(a.getAttribute("href"));if(!to)return;e.preventDefault();e.stopImmediatePropagation();location.href=to},true);var base=location.pathname.replace(/[^/]*$/,"");var f=window.fetch;window.fetch=function(i,o){var u=new URL(typeof i==="string"?i:(i&&i.url)||String(i),location.href);if(u.origin===location.origin&&u.pathname.indexOf(base)!==0)return Promise.reject(new Error("prefetch disabled in preview"));return f.apply(this,arguments)}})();\n`;

for (const path of files(PREVIEW)) {
  if (!/\.(html|js|css|txt)$/.test(path)) continue;
  let text = readFileSync(path, "utf8");
  const depth = relative(PREVIEW, dirname(path));
  const toRoot = depth ? relative(dirname(path), PREVIEW) + "/" : "./";

  if (path.endsWith(".css")) {
    text = text.replaceAll("url(/_next/", `url(${toRoot}_next/`);
  } else if (path.endsWith(".js")) {
    // Chunk loader base path: resolved against the page, which always sits at the root.
    text = text.replaceAll('"/_next/', '"./_next/');
  } else {
    text = text.replaceAll('"/_next/', `"${toRoot}_next/`).replaceAll('"/icon.svg', `"${toRoot}icon.svg`);
    text = text.replaceAll(':HL["/_next/', `:HL["${toRoot}_next/`);
  }
  if (path.endsWith(".js") && path.includes("_next/static/chunks/")) text = navigationShim + text;
  writeFileSync(path, text);
}

// The preview host reserves names starting with "_": move _next/ to assets/.
renameSync(join(PREVIEW, "_next"), join(PREVIEW, "assets"));
for (const path of files(PREVIEW)) {
  if (!/\.(html|js|css)$/.test(path)) continue;
  writeFileSync(
    path,
    readFileSync(path, "utf8").replaceAll("_next/static/", "assets/static/").replaceAll('"./_next/', '"./assets/'),
  );
}
// Remove files the static preview never requests (router payloads, Pages-router manifests, 404 shells).
for (const path of files(PREVIEW)) {
  const rel = relative(PREVIEW, path);
  if (rel.endsWith(".txt") || /(^|\/)_/.test(rel) || rel === "404.html") rmSync(path);
}
for (const dir of readdirSync(PREVIEW)) {
  const path = join(PREVIEW, dir);
  if (statSync(path).isDirectory() && files(path).length === 0) rmSync(path, { recursive: true });
}

console.log(`\n✓ Preview written to ${relative(ROOT, PREVIEW)}/ (${pages.length} pages: ${pages.join(", ")})`);
