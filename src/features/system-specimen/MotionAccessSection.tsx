"use client";

import { useEffect, useState } from "react";
import { Button, Kbd } from "@/design-system/components";
import { motion } from "@/design-system/tokens";
import { cx } from "@/lib/utils/cx";
import { Specimen, SpecimenSection, StateLabel } from "./SpecimenSection";

const durations = [
  { token: "duration-fast", ms: motion.fast, use: "Colour and underline changes on hover and focus" },
  { token: "duration-base", ms: motion.base, use: "Panels and menus opening" },
  { token: "duration-slow", ms: motion.slow, use: "The largest movements, such as a lab comparison" },
] as const;

const durationVar: Record<string, string> = {
  "duration-fast": "duration-(--duration-fast)",
  "duration-base": "duration-(--duration-base)",
  "duration-slow": "duration-(--duration-slow)",
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  return reduced;
}

export function MotionSection() {
  const [moved, setMoved] = useState(false);
  const reduced = useReducedMotion();
  return (
    <SpecimenSection
      id="motion"
      intro="Motion is used only to explain a change of state. Three durations and one easing curve; nothing loops, bounces or decorates."
    >
      <Specimen
        title="Durations"
        note={`Easing: ${motion.easing} — a quick start and a long, gentle stop, so things arrive calmly.`}
      >
        <div className="flex flex-col gap-6">
          <ol className="flex flex-col">
            {durations.map((d) => (
              <li key={d.token} className="flex flex-col gap-3 border-t border-rule py-4">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-mono text-sm text-ink">{d.token}</span>
                  <span className="font-mono text-xs text-ink-muted">{d.ms} ms</span>
                  <span className="text-sm text-ink-muted">{d.use}</span>
                </div>
                <div className="relative h-4 border-b border-rule">
                  <span
                    className={cx(
                      "absolute bottom-0 block size-4 bg-ink transition-inset",
                      durationVar[d.token],
                      moved ? "motion-demo-end" : "start-0",
                    )}
                  />
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="secondary" onClick={() => setMoved((m) => !m)}>
              Play
            </Button>
            <StateLabel>
              {reduced ? "Reduced motion is on: changes happen instantly." : "Reduced motion is off on this device."}
            </StateLabel>
          </div>
        </div>
      </Specimen>
    </SpecimenSection>
  );
}

const keys: Array<{ keys: string[]; action: string }> = [
  { keys: ["Tab"], action: "Move to the next control" },
  { keys: ["Shift", "Tab"], action: "Move to the previous control" },
  { keys: ["Enter"], action: "Follow a link, press a button" },
  { keys: ["Space"], action: "Press a button, choose an option" },
  { keys: ["←", "→"], action: "Move within tabs, segmented controls and sliders" },
  { keys: ["Esc"], action: "Close a dialog or the menu" },
  { keys: ["Shift", "G"], action: "Show or hide the system overlay" },
];

export function AccessibilitySection() {
  return (
    <SpecimenSection
      id="accessibility"
      intro="The baseline is WCAG 2.2 AA. It is tested automatically on every page, not checked by eye."
    >
      <Specimen
        title="Focus"
        note="A 2 px accent outline with a 2 px gap, on every interactive element, whenever the keyboard is in use."
      >
        <div className="flex flex-wrap items-end gap-6">
          <div className="flex flex-col items-start gap-2">
            <Button demoState="focus" tabIndex={-1}>
              Focused button
            </Button>
            <StateLabel>outline 2 px · offset 2 px · accent</StateLabel>
          </div>
        </div>
      </Specimen>
      <Specimen
        title="Target size"
        note="Every target is at least 24 × 24 px (the AA minimum). Primary controls are 44 px tall."
      >
        <div className="flex flex-wrap items-end gap-8">
          <div className="flex flex-col items-start gap-2">
            <span className="block size-6 border border-ink" />
            <StateLabel>24 px minimum</StateLabel>
          </div>
          <div className="flex flex-col items-start gap-2">
            <span className="block h-12 w-32 border border-ink" />
            <StateLabel>44–48 px comfortable</StateLabel>
          </div>
        </div>
      </Specimen>
      <Specimen title="Keyboard">
        <table className="w-full max-w-measure border-collapse text-sm">
          <tbody>
            {keys.map((row) => (
              <tr key={row.action} className="border-t border-rule">
                <td className="py-3 pe-6 whitespace-nowrap">
                  <span className="inline-flex gap-1">
                    {row.keys.map((k) => (
                      <Kbd key={k}>{k}</Kbd>
                    ))}
                  </span>
                </td>
                <td className="py-3 text-ink">{row.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Specimen>
      <Specimen title="Other commitments">
        <ul className="flex max-w-measure flex-col gap-2 text-base text-ink">
          <li>Colour never carries meaning alone: every state also has a word or a shape.</li>
          <li>Every page has landmarks, one main heading and a skip link.</li>
          <li>Text can be enlarged to 200% without loss of content.</li>
          <li>Value changes in controls are announced to screen readers.</li>
        </ul>
      </Specimen>
    </SpecimenSection>
  );
}
