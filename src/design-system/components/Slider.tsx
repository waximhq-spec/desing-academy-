"use client";

import { useId, type CSSProperties } from "react";
import { cx } from "@/lib/utils/cx";

type SliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  hint?: string;
  disabled?: boolean;
  onChange: (value: number) => void;
  /** Text read by screen readers, e.g. "16 pixels". Defaults to value + unit. */
  valueText?: string;
  demoState?: string;
};

/** A native range input with a visible label and a live, monospaced value readout. */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  hint,
  disabled,
  onChange,
  valueText,
  demoState,
}: SliderProps) {
  const id = useId();
  const fill = `${((value - min) / (max - min)) * 100}%`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm text-ink tabular-nums">
          {value}
          {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        className={cx("da-range", disabled && "cursor-not-allowed")}
        data-state={demoState}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={valueText ?? `${value}${unit}`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        style={{ "--fill": fill } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
