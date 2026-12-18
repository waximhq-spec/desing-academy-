"use client";

import { useSettings } from "@/lib/data";
import { overlay as text } from "@/strings/en";
import { cx } from "@/lib/utils/cx";

/** Header button that shows or hides the system overlay. */
export function OverlayToggle({ compact = false }: { compact?: boolean }) {
  const [settings, update] = useSettings();
  const on = settings.showSystemOverlay;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={compact ? text.show : undefined}
      aria-keyshortcuts="Shift+G"
      title={`${text.show} (${text.shortcutHint})`}
      onClick={() => update({ showSystemOverlay: !on })}
      className={cx(
        "inline-flex items-center gap-2 rounded-sm border px-3 py-2 text-sm font-medium transition-quiet",
        "is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid",
        on ? "border-accent bg-accent text-on-accent" : "border-rule-strong text-ink is-hover:border-ink",
      )}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="shrink-0">
        <path d="M2 1v14M6 1v14M10 1v14M14 1v14" stroke="currentColor" strokeWidth="1.25" fill="none" />
        <path d="M0 5h16M0 11h16" stroke="currentColor" strokeWidth="0.75" fill="none" opacity="0.6" />
      </svg>
      {!compact && <span>{text.short}</span>}
    </button>
  );
}
