"use client";

import { useEffect, useRef, useState } from "react";
import { Text } from "@/design-system/components";
import { measure, typeScale } from "@/design-system/tokens";
import { cx } from "@/lib/utils/cx";
import { Specimen, SpecimenSection } from "./SpecimenSection";

const faces = [
  {
    name: "Newsreader",
    family: "font-serif",
    role: "Display and headings",
    why: "A contemporary text serif with an optical-size axis: it redraws itself for large and small sizes, which is itself a lesson in this school.",
    axes: "Weight 200–800 · Optical size 6–72 · Roman and italic",
    designer: "Production Type",
  },
  {
    name: "Instrument Sans",
    family: "font-sans",
    role: "Interface and body text",
    why: "A clear, contemporary grotesque with open shapes that stay legible at small interface sizes without the anonymity of the usual defaults.",
    axes: "Weight 400–700 · Width 75–100 · Roman and italic",
    designer: "Instrument",
  },
  {
    name: "JetBrains Mono",
    family: "font-mono",
    role: "Values, measurements and code",
    why: "Monospaced figures keep measurements in labs and specimens aligned, and mark them as data rather than prose.",
    axes: "Weight 100–800",
    designer: "JetBrains",
  },
] as const;

const sampleClass: Record<string, string> = {
  display: "font-serif text-display tracking-display",
  "4xl": "font-serif text-4xl tracking-display",
  "3xl": "font-serif text-3xl font-medium tracking-heading",
  "2xl": "font-serif text-2xl font-medium tracking-heading",
  xl: "font-serif text-xl font-semibold",
  lg: "text-lg",
  base: "text-base",
  sm: "text-sm",
  xs: "text-xs",
};

/** Reads the size and line height the browser is actually using right now. */
function useComputedType(count: number) {
  const refs = useRef<Array<HTMLElement | null>>([]);
  const [values, setValues] = useState<string[]>([]);
  useEffect(() => {
    const read = () =>
      setValues(
        refs.current.slice(0, count).map((el) => {
          if (!el) return "";
          const s = getComputedStyle(el);
          return `${Math.round(parseFloat(s.fontSize))} / ${Math.round(parseFloat(s.lineHeight))}`;
        }),
      );
    read();
    document.fonts?.ready.then(read);
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [count]);
  return { refs, values };
}

/** Characters per line, by the typographer's method: measure ÷ (lowercase alphabet length ÷ 26). */
function useCharactersPerLine() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [cpl, setCpl] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const style = getComputedStyle(el);
      const canvas = document.createElement("canvas").getContext("2d");
      if (!canvas) return;
      canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const perChar = canvas.measureText("abcdefghijklmnopqrstuvwxyz").width / 26;
      setCpl(Math.round(el.clientWidth / perChar));
    };
    read();
    document.fonts?.ready.then(read);
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, cpl };
}

export function TypographySection() {
  const { refs, values } = useComputedType(typeScale.length);
  const { ref: measureRef, cpl } = useCharactersPerLine();
  const inRange = cpl !== null && cpl >= measure.minCharacters && cpl <= measure.maxCharacters;

  return (
    <SpecimenSection
      id="typography"
      intro="Three open-licensed typefaces, self-hosted. A serif for headings, a grotesque for reading and interface, a mono for measurements."
    >
      <Specimen title="Typefaces">
        <ul className="flex flex-col">
          {faces.map((face) => (
            <li key={face.name} className="page-grid gap-y-4 border-t border-rule py-8 first:border-t-0 first:pt-0">
              <div className={cx("col-span-4 md:col-span-3 lg:col-span-3", face.family)}>
                <span className="block text-display leading-none text-ink">Aa</span>
              </div>
              <div className="col-span-4 flex flex-col gap-3 md:col-span-5 lg:col-span-6">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="text-xl font-semibold text-ink">{face.name}</span>
                  <span className="text-sm text-ink-muted">{face.role}</span>
                </div>
                <p className={cx("text-lg break-words text-ink", face.family)}>
                  ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789
                </p>
                <Text variant="small" tone="muted">
                  {face.why}
                </Text>
                <p className="font-mono text-xs text-ink-muted">
                  {face.axes} · {face.designer} · SIL Open Font License
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Specimen>

      <Specimen
        title="Type scale"
        note="Sizes step up by roughly 1.25 and change at each breakpoint. Every line height is a multiple of 4 px, so text sits on the baseline grid. The size column is read from the browser at this width."
      >
        <ol className="flex flex-col">
          {typeScale.map((step, i) => (
            <li
              key={step.token}
              className="flex flex-col gap-2 border-t border-rule py-4 md:flex-row md:items-baseline md:gap-6"
            >
              <div className="flex shrink-0 gap-4 md:w-32 md:flex-col md:gap-1">
                <span className="font-mono text-sm text-ink">text-{step.token}</span>
                <span className="font-mono text-xs text-ink-muted tabular-nums" data-testid={`type-${step.token}`}>
                  {values[i] ? `${values[i]} px` : "…"}
                </span>
              </div>
              <span
                ref={(el) => {
                  refs.current[i] = el;
                }}
                className={cx("min-w-0 break-words text-ink", sampleClass[step.token])}
              >
                {step.use}
              </span>
            </li>
          ))}
        </ol>
      </Specimen>

      <Specimen
        title="Reading measure"
        note="Body text is limited to a measure of 60–72 characters per line: long enough to read in phrases, short enough for the eye to find the next line."
      >
        <div className="flex flex-col gap-4">
          <p ref={measureRef} className="max-w-measure text-base text-ink" data-testid="measure-sample">
            Typography is the craft of giving language a visible form. Its first duty is to the reader: to make text
            easy to enter, comfortable to follow and clear in its structure. Everything else — style, mood, identity —
            is built on top of that duty, never instead of it. Line length is one of its quietest decisions and one of
            its most important, because a line that is too long tires the eye on every return.
          </p>
          <p className="font-mono text-xs text-ink-muted" data-testid="measure-readout" data-cpl={cpl ?? ""}>
            {cpl === null
              ? "Measuring…"
              : `≈ ${cpl} characters per line at this width · target ${measure.minCharacters}–${measure.maxCharacters} · ${inRange ? "within range" : "outside range (narrow screen)"}`}
          </p>
        </div>
      </Specimen>
    </SpecimenSection>
  );
}
