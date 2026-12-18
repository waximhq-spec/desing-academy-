import type { ReactNode } from "react";
import { Text } from "@/design-system/components";
import { OverlayToggle } from "@/features/system-overlay";
import { SpecimenSection } from "./SpecimenSection";

function Figure({ children }: { children: ReactNode }) {
  return <div className="flex h-32 items-end border-b border-rule pb-4">{children}</div>;
}

const principles: Array<{ name: string; text: string; figure: ReactNode }> = [
  {
    name: "Typography leads",
    text: "Hierarchy comes from size, weight and space. Boxes, shadows and colour are not needed to say what matters most.",
    figure: (
      <div className="flex flex-col gap-1">
        <span className="font-serif text-3xl tracking-heading text-ink">Title</span>
        <span className="text-base font-semibold text-ink">Subheading</span>
        <span className="text-sm text-ink-muted">Running text, set small and quiet.</span>
      </div>
    ),
  },
  {
    name: "Paper and ink",
    text: "A warm off-white ground, near-black text and one signal colour, used sparingly so it always means something.",
    figure: (
      <div className="flex items-end gap-2">
        <span className="block size-16 border border-rule bg-paper" />
        <span className="block size-16 bg-ink" />
        <span className="block size-6 bg-accent" />
      </div>
    ),
  },
  {
    name: "Visible structure",
    text: "Hairline rules and a real column grid organise the page, instead of cards and containers.",
    figure: (
      <div className="flex w-full flex-col gap-3">
        <span className="block border-t border-ink" />
        <span className="block h-2 w-2/3 bg-rule" />
        <span className="block border-t border-rule" />
        <span className="block h-2 w-1/2 bg-rule" />
      </div>
    ),
  },
  {
    name: "Sharp geometry",
    text: "Square corners by default; two pixels at most on small controls. Nothing is softened for its own sake.",
    figure: (
      <div className="flex items-end gap-4">
        <span className="block size-16 border border-ink" />
        <span className="block size-16 rounded-sm border border-ink" />
        <span className="font-mono text-xs text-ink-muted">0 px · 2 px</span>
      </div>
    ),
  },
  {
    name: "Quiet motion",
    text: "Movement only explains a change: 150 to 250 milliseconds, easing out, and none at all when reduced motion is requested.",
    figure: (
      <svg
        viewBox="0 0 120 80"
        className="h-24 w-32 text-ink"
        aria-label="Easing curve: fast start, gentle stop"
        role="img"
      >
        <path d="M0 80 L120 80 M0 80 L0 0" className="stroke-rule" strokeWidth="1" fill="none" />
        <path d="M0 80 C24 80 0 0 120 0" stroke="currentColor" strokeWidth="1.5" fill="none" />
      </svg>
    ),
  },
  {
    name: "Self-demonstrating",
    text: "The school is built on the system it teaches. Turn on the overlay to see the grid and baseline under any page.",
    figure: <OverlayToggle />,
  },
];

export function PrinciplesSection() {
  return (
    <SpecimenSection
      id="principles"
      intro="Six decisions that every screen follows. Each is shown here, not only stated."
    >
      <ul className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {principles.map((p) => (
          <li key={p.name} className="flex flex-col gap-4">
            <Figure>{p.figure}</Figure>
            <span className="text-base font-semibold text-ink">{p.name}</span>
            <Text variant="small" tone="muted">
              {p.text}
            </Text>
          </li>
        ))}
      </ul>
    </SpecimenSection>
  );
}
