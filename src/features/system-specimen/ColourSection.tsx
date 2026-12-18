"use client";

import { useSyncExternalStore } from "react";
import { Tag } from "@/design-system/components";
import { colors, contrastPairs, requiredRatio, type ColorToken } from "@/design-system/tokens";
import { contrastRatio, formatRatio } from "@/lib/utils/contrast";
import { cx } from "@/lib/utils/cx";
import { Specimen, SpecimenSection } from "./SpecimenSection";

// Full class names per token so Tailwind generates them.
const bg: Record<ColorToken, string> = {
  paper: "bg-paper",
  "paper-raised": "bg-paper-raised",
  ink: "bg-ink",
  "ink-muted": "bg-ink-muted",
  rule: "bg-rule",
  "rule-strong": "bg-rule-strong",
  accent: "bg-accent",
  "on-accent": "bg-on-accent",
  positive: "bg-positive",
  caution: "bg-caution",
  critical: "bg-critical",
};
const fg: Record<ColorToken, string> = {
  paper: "text-paper",
  "paper-raised": "text-paper-raised",
  ink: "text-ink",
  "ink-muted": "text-ink-muted",
  rule: "text-rule",
  "rule-strong": "text-rule-strong",
  accent: "text-accent",
  "on-accent": "text-on-accent",
  positive: "text-positive",
  caution: "text-caution",
  critical: "text-critical",
};

function toHex(rgb: string): string | null {
  const parts = rgb.match(/\d+(\.\d+)?/g);
  if (rgb.startsWith("#")) return rgb.toUpperCase();
  if (!parts || parts.length < 3) return null;
  return `#${parts
    .slice(0, 3)
    .map((n) => Math.round(Number(n)).toString(16).padStart(2, "0"))
    .join("")}`.toUpperCase();
}

/**
 * Colour values read back from the live stylesheet, so this page reports
 * what the CSS really contains, not what the documentation says.
 * The stylesheet is an external system, hence useSyncExternalStore.
 */
let liveCache: Record<string, string> | null = null;

function readLiveColours(): Record<string, string> {
  if (liveCache) return liveCache;
  const probe = document.createElement("span");
  document.body.append(probe);
  const out: Record<string, string> = {};
  for (const token of Object.keys(colors)) {
    probe.style.color = `var(--color-${token})`;
    const hex = toHex(getComputedStyle(probe).color);
    if (hex) out[token] = hex;
  }
  probe.remove();
  liveCache = out;
  return out;
}

const noSubscription = () => () => {};

function useLiveColours() {
  const live = useSyncExternalStore(noSubscription, readLiveColours, () => null);
  return (token: ColorToken) => live?.[token] ?? colors[token].value;
}

const groups: Array<{ title: string; tokens: ColorToken[] }> = [
  { title: "Paper and ink", tokens: ["paper", "paper-raised", "ink", "ink-muted"] },
  { title: "Rules", tokens: ["rule", "rule-strong"] },
  { title: "Signal", tokens: ["accent", "on-accent"] },
  { title: "Feedback", tokens: ["positive", "caution", "critical"] },
];

export function ColourSection() {
  const value = useLiveColours();
  return (
    <SpecimenSection
      id="colour"
      intro="A restrained palette named by role, not by hue. Contrast ratios below are computed in your browser from the live stylesheet."
    >
      {groups.map((group) => (
        <Specimen key={group.title} title={group.title}>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-4">
            {group.tokens.map((token) => (
              <li key={token} className="flex flex-col gap-3">
                <span className={cx("block h-24 border border-rule", bg[token])} />
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-semibold text-ink">{token}</span>
                  <span className="font-mono text-xs text-ink tabular-nums" data-testid={`hex-${token}`}>
                    {value(token)}
                  </span>
                  <span className="text-xs text-ink-muted">{colors[token].role}</span>
                </div>
              </li>
            ))}
          </ul>
        </Specimen>
      ))}

      <Specimen
        title="Contrast"
        note="Every colour pair the interface is allowed to use, with the WCAG 2.2 AA level it must meet: 4.5:1 for text, 3:1 for control boundaries and focus indicators. Ratios are rounded down."
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-ink text-start">
                <th scope="col" className="py-2 pe-4 text-start font-semibold">
                  Sample
                </th>
                <th scope="col" className="py-2 pe-4 text-start font-semibold">
                  Pair
                </th>
                <th scope="col" className="hidden py-2 pe-4 text-start font-semibold md:table-cell">
                  Use
                </th>
                <th scope="col" className="py-2 pe-4 text-end font-semibold">
                  Ratio
                </th>
                <th scope="col" className="py-2 text-end font-semibold">
                  AA
                </th>
              </tr>
            </thead>
            <tbody>
              {contrastPairs.map((pair) => {
                const ratio = contrastRatio(value(pair.fg), value(pair.bg));
                const pass = ratio >= requiredRatio[pair.requirement];
                return (
                  <tr key={`${pair.fg}-${pair.bg}-${pair.use}`} className="border-b border-rule">
                    <td className="py-3 pe-4">
                      <span
                        className={cx(
                          "inline-flex size-12 items-center justify-center border border-rule font-serif text-xl",
                          bg[pair.bg],
                          fg[pair.fg],
                        )}
                      >
                        {pair.requirement === "non-text" ? (
                          <span className={cx("block size-6 border-2", `border-current`)} />
                        ) : (
                          "Aa"
                        )}
                      </span>
                    </td>
                    <td className="py-3 pe-4 font-mono text-xs whitespace-nowrap">
                      {pair.fg}
                      <br />
                      <span className="text-ink-muted">on {pair.bg}</span>
                    </td>
                    <td className="hidden py-3 pe-4 text-ink-muted md:table-cell">{pair.use}</td>
                    <td className="py-3 pe-4 text-end font-mono tabular-nums whitespace-nowrap">
                      {formatRatio(ratio)}
                    </td>
                    <td className="py-3 text-end">
                      <Tag tone={pass ? "positive" : "critical"}>
                        {pass ? "Pass" : "Fail"} {requiredRatio[pair.requirement]}
                      </Tag>
                    </td>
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
