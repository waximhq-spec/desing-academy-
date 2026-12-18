"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  actions: ReactNode;
};

/**
 * Modal dialog on the native <dialog> element. The browser makes the rest of
 * the page inert and closes on Escape; we return focus to the element that
 * opened it.
 */
export function Dialog({ open, onClose, title, description, children, actions }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnTo.current = document.activeElement as HTMLElement | null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onDialogClose = () => {
      returnTo.current?.focus();
      returnTo.current = null;
      if (open) onClose();
    };
    dialog.addEventListener("close", onDialogClose);
    return () => dialog.removeEventListener("close", onDialogClose);
  }, [open, onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      className={
        "m-auto w-full max-w-measure rounded-sm border border-ink bg-paper-raised p-0 text-ink shadow-float " +
        "backdrop:bg-ink/40"
      }
    >
      <div className="flex flex-col gap-6 p-8">
        <div className="flex flex-col gap-3">
          <h2 id={`${id}-title`} className="font-serif text-2xl font-medium tracking-heading">
            {title}
          </h2>
          {description && (
            <p id={`${id}-desc`} className="text-base text-ink-muted">
              {description}
            </p>
          )}
        </div>
        {children}
        <div className="flex flex-wrap justify-end gap-3 border-t border-rule pt-6">{actions}</div>
      </div>
    </dialog>
  );
}
