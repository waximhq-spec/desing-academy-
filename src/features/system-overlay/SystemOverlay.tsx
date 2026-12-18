"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/lib/data";
import { breakpoints, grid } from "@/design-system/tokens";
import { overlay as text } from "@/strings/en";
import { cx } from "@/lib/utils/cx";

function currentGrid() {
  if (typeof window === "undefined") return grid.base;
  const w = window.innerWidth;
  if (w >= breakpoints.lg) return grid.lg;
  if (w >= breakpoints.md) return grid.md;
  return grid.base;
}

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/** Global keyboard shortcut: Shift + G toggles the overlay (ignored while typing). */
export function useOverlayShortcut() {
  const [settings, update] = useSettings();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "g" || !event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      update({ showSystemOverlay: !settings.showSystemOverlay });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settings.showSystemOverlay, update]);
}

/**
 * Draws the page's real column grid, gutters, margins and 4px baseline over
 * the whole document. It uses the same CSS grid variables as the layout, so
 * what you see is the system the page is built on, not a picture of it.
 */
export function SystemOverlay() {
  const [settings] = useSettings();
  useOverlayShortcut();
  const [g, setG] = useState<{ columns: number; gutter: number; margin: number }>(grid.base);

  useEffect(() => {
    const onResize = () => setG(currentGrid());
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!settings.showSystemOverlay) return null;

  return (
    <>
      <div
        aria-hidden="true"
        data-testid="system-overlay"
        className="pointer-events-none absolute inset-0 z-(--z-overlay)"
      >
        <div className="baseline-grid absolute inset-0" />
        <div className="page-container h-full">
          <div className="page-grid h-full">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className={cx(
                  "h-full border-x border-accent/40 bg-accent/10",
                  i >= 4 && "hidden md:block",
                  i >= 8 && "md:hidden lg:block",
                )}
              />
            ))}
          </div>
        </div>
      </div>
      <p
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 start-4 z-(--z-overlay) rounded-sm border border-accent bg-paper-raised px-3 py-1 font-mono text-xs text-ink"
      >
        {text.legend(g.columns, g.gutter, g.margin)}
      </p>
    </>
  );
}
