import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { checkSource, definedTokens } from "../../scripts/check-tokens";

const ROOT = join(__dirname, "../..");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(tsx?|css|json)$/.test(name) ? [path] : [];
  });
}

const source = [...files(join(ROOT, "src")), ...files(join(ROOT, "content"))].map((path) => ({
  file: relative(ROOT, path),
  text: readFileSync(path, "utf8"),
}));

describe("data boundary (acceptance criterion 15)", () => {
  it("only src/lib/data touches browser storage", () => {
    const offenders = source
      .filter((f) => !f.file.startsWith("src/lib/data/"))
      .filter((f) =>
        /\b(localStorage|sessionStorage|indexedDB)\b/.test(
          f.text.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, ""),
        ),
      )
      .map((f) => f.file);
    expect(offenders).toEqual([]);
  });

  it("settings use localStorage only; records use IndexedDB only", () => {
    const code = (f: string) =>
      source
        .find((s) => s.file === f)!
        .text.replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
    expect(code("src/lib/data/settings.ts")).not.toMatch(/indexedDB|openDB|idb/);
    expect(code("src/lib/data/records.ts")).not.toMatch(/localStorage/);
  });
});

// M1 criterion 18, updated for M2 (approved plan §1): MDX is now part of the stack;
// authentication, cloud databases, AI and payments are still out of scope.
describe("scope", () => {
  const pkg = readFileSync(join(ROOT, "package.json"), "utf8");
  const forbidden =
    /supabase|@anthropic-ai|anthropic\.com|next-auth|auth0|clerk|stripe|\bsign-?in\b|\bsign-?up\b|\blogin\b|password/i;

  it("no authentication, cloud database, AI or payments in dependencies", () => {
    expect(pkg).not.toMatch(forbidden);
  });

  it("no authentication, cloud database, AI or payments in source", () => {
    expect(source.filter((f) => forbidden.test(f.text)).map((f) => f.file)).toEqual([]);
  });

  it("no API routes, lab framework or AI code yet", () => {
    expect(existsSync(join(ROOT, "src/app/api"))).toBe(false);
    expect(existsSync(join(ROOT, "src/features/labs"))).toBe(false);
    expect(existsSync(join(ROOT, "src/lib/ai"))).toBe(false);
  });
});

describe("token check catches every kind of violation (criterion 4)", () => {
  const tokens = definedTokens(":root { --z-toast: 50; }");
  const colours = new Set(["ink", "paper"]);
  const check = (line: string, file = "src/x.tsx") => checkSource(file, line, tokens, colours).map((v) => v.rule);

  it.each([
    ['className="p-[13px]"', /arbitrary/],
    ['className="data-[open]:flex"', /arbitrary/],
    ['className="[&>p]:mt-4"', /arbitrary/],
    ['className="z-(--z-nope)"', /undefined token/],
    ['className="p-5"', /not on the scale/],
    ['className="md:w-48"', /not on the scale/],
    ['className="text-5xl"', /unknown utility/],
    ['const c = "#ff0000";', /raw hex/],
    ["style={{ color: 'rgb(1, 2, 3)' }}", /raw colour function/],
  ])("flags %s", (line, rule) => {
    expect(check(line).join(" ")).toMatch(rule);
  });

  it.each(['className="p-4 gap-6 text-ink text-sm w-1/2 -mb-px"', 'className="z-(--z-toast)"', 'href="#main"'])(
    "allows %s",
    (line) => {
      expect(check(line)).toEqual([]);
    },
  );

  it("flags raw colours in CSS outside the token files", () => {
    expect(check("a { color: #123456; }", "src/app/globals.css")).not.toEqual([]);
  });

  it("the codebase passes", async () => {
    const { run } = await import("../../scripts/check-tokens");
    expect(run()).toEqual([]);
  });
});
