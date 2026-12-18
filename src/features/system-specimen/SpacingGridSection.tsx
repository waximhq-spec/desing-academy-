"use client";

import { useEffect, useState } from "react";
import { breakpoints, grid, spacing } from "@/design-system/tokens";
import { OverlayToggle } from "@/features/system-overlay";
import { cx } from "@/lib/utils/cx";
import { Specimen, SpecimenSection } from "./SpecimenSection";

const widths: Record<keyof typeof spacing, string> = {
  "1": "w-1",
  "2": "w-2",
  "3": "w-3",
  "4": "w-4",
  "6": "w-6",
  "8": "w-8",
  "12": "w-12",
  "16": "w-16",
  "24": "w-24",
  "32": "w-32",
};

const uses: Record<keyof typeof spacing, string> = {
  "1": "Icon to label, tag padding",
  "2": "Related items within a control",
  "3": "Control padding, list gaps",
  "4": "Default gap; field padding",
  "6": "Gutter on desktop; between related blocks",
  "8": "Between groups",
  "12": "Between sub-sections",
  "16": "Between sections",
  "24": "Major breaks, page sections",
  "32": "Largest pause",
};

export function SpacingSection() {
  return (
    <SpecimenSection
      id="spacing"
      intro="A 4 px base and an 8 px rhythm. Only these ten steps exist in the code: an off-scale value cannot be written."
    >
      <Specimen
        title="Scale"
        note="Steps are close together at the small end, where a few pixels change how controls group, and far apart at the large end, where only big differences are noticed."
      >
        <ol className="flex flex-col">
          {(Object.keys(spacing) as Array<keyof typeof spacing>).map((step) => (
            <li key={step} className="flex items-center gap-4 border-t border-rule py-3 md:gap-6">
              <span className="w-24 shrink-0 font-mono text-sm text-ink">space-{step}</span>
              <span className="w-12 shrink-0 text-end font-mono text-xs text-ink-muted tabular-nums">
                {spacing[step]} px
              </span>
              <span className="w-32 shrink-0">
                <span className={cx("block h-4 bg-accent", widths[step])} />
              </span>
              <span className="hidden text-sm text-ink-muted md:block">{uses[step]}</span>
            </li>
          ))}
        </ol>
      </Specimen>
    </SpecimenSection>
  );
}

function useBreakpoint() {
  const [bp, setBp] = useState<"base" | "md" | "lg" | "xl">("base");
  useEffect(() => {
    const read = () => {
      const w = window.innerWidth;
      setBp(w >= breakpoints.xl ? "xl" : w >= breakpoints.lg ? "lg" : w >= breakpoints.md ? "md" : "base");
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return bp;
}

const rows = [
  { key: "base", name: "Mobile", from: "0" },
  { key: "md", name: "Tablet", from: `${breakpoints.md}` },
  { key: "lg", name: "Desktop", from: `${breakpoints.lg}` },
  { key: "xl", name: "Wide", from: `${breakpoints.xl}` },
] as const;

export function GridSection() {
  const bp = useBreakpoint();
  return (
    <SpecimenSection
      id="grid"
      intro="Every page is set on one column grid. Resize the window and the grid below changes with it, because it is the real one."
    >
      <Specimen title="Columns at this width">
        <div className="flex flex-col gap-4">
          <div className="page-grid" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className={cx(
                  "flex h-24 items-end justify-center bg-accent/10 pb-2 font-mono text-xs text-ink",
                  i >= 4 && "hidden md:flex",
                  i >= 8 && "md:hidden lg:flex",
                )}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div>
            <OverlayToggle />
          </div>
        </div>
      </Specimen>
      <Specimen title="Breakpoints">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink">
                {["Breakpoint", "From", "Columns", "Gutter", "Margin"].map((h, i) => (
                  <th
                    key={h}
                    scope="col"
                    className={cx("py-2 pe-4 font-semibold", i === 0 ? "text-start" : "text-end")}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {rows.map((row) => {
                const g = grid[row.key];
                const current = row.key === bp;
                return (
                  <tr
                    key={row.key}
                    className={cx("border-b border-rule", current && "text-accent")}
                    aria-current={current || undefined}
                  >
                    <td className="py-3 pe-4 font-sans">
                      {row.name}
                      {current && <span className="ms-2 text-xs">← now</span>}
                    </td>
                    <td className="py-3 pe-4 text-end">{row.from} px</td>
                    <td className="py-3 pe-4 text-end">{g.columns}</td>
                    <td className="py-3 pe-4 text-end">{g.gutter} px</td>
                    <td className="py-3 pe-4 text-end">{g.margin} px</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Specimen>
    </SpecimenSection>
  );
}
