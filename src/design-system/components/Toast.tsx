"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

type Tone = "neutral" | "positive" | "critical";
type ToastItem = { id: number; message: string; tone: Tone };

const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});

/** Call `notify("…")` to show a short, self-dismissing message. */
export function useToast() {
  return useContext(ToastContext);
}

const DURATION_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  const notify = useCallback((message: string, tone: Tone = "neutral") => {
    const id = next.current++;
    setItems((all) => [...all.slice(-2), { id, message, tone }]);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-(--z-toast) flex flex-col items-end gap-2 p-4 md:p-8"
      >
        {items.map((item) => (
          <ToastMessage key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastMessage({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(item.id), DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [item.id, onDismiss]);

  return <ToastView message={item.message} tone={item.tone} onDismiss={() => onDismiss(item.id)} />;
}

/** The visual toast, exported separately so /system can show it statically. */
export function ToastView({
  message,
  tone = "neutral",
  onDismiss,
}: {
  message: string;
  tone?: Tone;
  onDismiss?: () => void;
}) {
  const mark = { neutral: "", positive: "✓", critical: "✕" }[tone];
  return (
    <div
      className={cx(
        "pointer-events-auto flex w-full max-w-measure items-start gap-4 rounded-sm bg-ink px-4 py-3 text-sm text-paper shadow-float",
        "md:w-auto",
      )}
    >
      {mark && (
        <span aria-hidden="true" className="font-mono">
          {mark}
        </span>
      )}
      <p className="flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="-my-1 px-2 py-1 text-sm text-paper underline underline-offset-4 is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-paper is-focus:outline-solid"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
