"use client";

import { useEffect, useState } from "react";
import { estimateStorage, requestPersistentStorage, type PersistenceState } from "@/lib/data";
import { Tag } from "@/design-system/components";
import { settingsText as t } from "@/strings/en";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

/** Asks the browser to keep this data, and shows what it said. */
export function StoragePanel() {
  const [state, setState] = useState<PersistenceState | "checking">("checking");
  const [usage, setUsage] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    requestPersistentStorage().then((s) => live && setState(s));
    estimateStorage().then((e) => live && e && setUsage(formatBytes(e.usage)));
    return () => {
      live = false;
    };
  }, []);

  const message =
    state === "granted"
      ? t.persistentGranted
      : state === "denied"
        ? t.persistentDenied
        : state === "unavailable"
          ? t.persistentUnavailable
          : "Checking…";
  const tagLabel = { checking: "Checking", granted: "Granted", denied: "Not granted", unavailable: "Not available" }[
    state
  ];
  const tone = state === "granted" ? "positive" : state === "denied" ? "caution" : "neutral";

  return (
    <dl className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <dt className="text-sm font-semibold text-ink">{t.persistentLabel}</dt>
        <dd className="flex flex-col items-start gap-2" data-testid="persistence">
          <Tag tone={tone}>{tagLabel}</Tag>
          <span className="max-w-measure text-sm text-ink-muted">{message}</span>
        </dd>
      </div>
      {usage && (
        <div className="flex items-baseline gap-4">
          <dt className="text-sm font-semibold text-ink">{t.usageLabel}</dt>
          <dd className="font-mono text-sm text-ink tabular-nums">{usage}</dd>
        </div>
      )}
    </dl>
  );
}
