"use client";

import { useId } from "react";
import { cx } from "@/lib/utils/cx";

type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  legend: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  hideLegend?: boolean;
  disabled?: boolean;
};

/**
 * A choice between a few mutually exclusive options.
 * Built on native radio buttons: arrow keys move the selection, Tab leaves the group.
 */
export function SegmentedControl<T extends string>({
  legend,
  options,
  value,
  onChange,
  hideLegend,
  disabled,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0" disabled={disabled}>
      <legend className={cx("mb-2 p-0 text-sm font-semibold text-ink", hideLegend && "visually-hidden")}>
        {legend}
      </legend>
      <div className="inline-flex w-fit max-w-full flex-wrap rounded-sm border border-rule-strong bg-paper-raised">
        {options.map((option, index) => (
          <label key={option.value} className={cx("relative flex", index > 0 && "border-s border-rule-strong")}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer visually-hidden"
            />
            <span
              className={
                "cursor-pointer px-4 py-2 text-sm font-medium text-ink transition-quiet " +
                "peer-checked:bg-ink peer-checked:text-paper peer-hover:bg-paper peer-checked:peer-hover:bg-ink " +
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-focus-visible:outline-solid " +
                "peer-disabled:cursor-not-allowed peer-disabled:text-ink-muted peer-disabled:peer-checked:bg-rule"
              }
            >
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
