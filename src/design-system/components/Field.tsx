"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

type ControlProps = { id: string; "aria-describedby"?: string; "aria-invalid"?: true };

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  children: (control: ControlProps) => ReactNode;
  className?: string;
};

/** Label, control, hint and error, wired together for assistive technology. */
export function Field({ label, hint, error, children, className }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cx("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && (
        <p id={hintId} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-baseline gap-2 text-sm font-medium text-critical">
          <span aria-hidden="true" className="font-mono">
            ✕
          </span>
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-sm border border-rule-strong bg-paper-raised px-3 py-2 font-sans text-base text-ink " +
  "placeholder:text-ink-muted transition-quiet " +
  "is-hover:border-ink is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid " +
  "aria-invalid:border-critical aria-invalid:border-2 " +
  "disabled:cursor-not-allowed disabled:border-rule disabled:bg-paper disabled:text-ink-muted";

export function Input({
  className,
  demoState,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { demoState?: string }) {
  return <input data-state={demoState} className={cx(inputClass, className)} {...rest} />;
}
