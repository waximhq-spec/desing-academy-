"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

type Tab = { id: string; label: string; content: ReactNode };

/**
 * WAI-ARIA tabs (automatic activation).
 * ←/→ move between tabs, Home/End jump to first/last, Tab moves into the panel.
 */
export function Tabs({ tabs, label, defaultTab }: { tabs: readonly Tab[]; label: string; defaultTab?: string }) {
  const base = useId();
  const [selected, setSelected] = useState(defaultTab ?? tabs[0]?.id);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function focusAt(index: number) {
    const count = tabs.length;
    const next = (index + count) % count;
    const tab = tabs[next];
    if (!tab) return;
    setSelected(tab.id);
    refs.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent, index: number) {
    const keys: Record<string, () => void> = {
      ArrowRight: () => focusAt(index + 1),
      ArrowLeft: () => focusAt(index - 1),
      Home: () => focusAt(0),
      End: () => focusAt(tabs.length - 1),
    };
    const action = keys[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-6 border-b border-rule">
        {tabs.map((tab, index) => {
          const isSelected = tab.id === selected;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                refs.current[index] = el;
              }}
              role="tab"
              type="button"
              id={`${base}-tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`${base}-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelected(tab.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cx(
                "-mb-px border-b-2 py-3 text-sm font-medium transition-quiet",
                "is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid",
                isSelected ? "border-accent text-ink" : "border-transparent text-ink-muted is-hover:text-ink",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`${base}-panel-${tab.id}`}
          aria-labelledby={`${base}-tab-${tab.id}`}
          hidden={tab.id !== selected}
          tabIndex={0}
          className="is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
