"use client";

import { useRef, useState } from "react";
import {
  applyBackup,
  backupFileName,
  createBackup,
  markBackedUp,
  parseBackup,
  serializeBackup,
  useSettings,
  type Backup,
} from "@/lib/data";
import { Button, Dialog, useToast } from "@/design-system/components";
import { settingsText as t } from "@/strings/en";

function formatDate(iso: string | null) {
  if (!iso) return t.never;
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short" }).format(new Date(iso));
}

function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Export and import of everything this device holds. */
export function BackupPanel() {
  const [settings] = useSettings();
  const notify = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onExport() {
    setBusy(true);
    try {
      const backup = await createBackup();
      download(backupFileName(new Date(backup.exportedAt)), serializeBackup(backup));
      markBackedUp(backup.exportedAt);
      notify(t.exported, "positive");
    } finally {
      setBusy(false);
    }
  }

  async function onCopy() {
    const backup = await createBackup();
    try {
      await navigator.clipboard.writeText(serializeBackup(backup));
      markBackedUp(backup.exportedAt);
      notify(t.copied, "positive");
    } catch {
      notify(t.copyFailed, "critical");
    }
  }

  async function onFile(file: File | undefined) {
    setError(null);
    if (!file) return;
    const result = await parseBackup(await file.text());
    if (fileInput.current) fileInput.current.value = "";
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPending(result.backup);
  }

  async function onConfirmImport() {
    if (!pending) return;
    setBusy(true);
    try {
      await applyBackup(pending);
      notify(t.imported, "positive");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The backup could not be imported. Nothing was changed.");
    } finally {
      setPending(null);
      setBusy(false);
    }
  }

  const recordCount = pending ? Object.values(pending.collections).reduce((n, list) => n + list.length, 0) : 0;

  return (
    <div className="flex flex-col gap-6">
      <dl className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <dt className="text-sm text-ink-muted">{t.lastBackup}</dt>
        <dd className="text-sm font-medium text-ink" data-testid="last-backup">
          {formatDate(settings.lastBackupAt)}
        </dd>
      </dl>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onExport} disabled={busy}>
          {t.exportButton}
        </Button>
        <Button variant="secondary" onClick={() => fileInput.current?.click()} disabled={busy}>
          {t.importButton}
        </Button>
        <Button variant="quiet" onClick={onCopy} disabled={busy}>
          {t.copyButton}
        </Button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        data-testid="backup-file-input"
        onChange={(event) => onFile(event.target.files?.[0])}
      />
      {error && (
        <p
          role="alert"
          className="flex max-w-measure items-baseline gap-2 border-s-2 border-critical ps-4 text-sm font-medium text-critical"
        >
          <span aria-hidden="true" className="font-mono">
            ✕
          </span>
          {error}
        </p>
      )}
      <Dialog
        open={pending !== null}
        onClose={() => setPending(null)}
        title={t.importConfirmTitle}
        description={t.importConfirmBody}
        actions={
          <>
            <Button variant="secondary" onClick={() => setPending(null)}>
              {t.cancel}
            </Button>
            <Button onClick={onConfirmImport} disabled={busy}>
              {t.importConfirm}
            </Button>
          </>
        }
      >
        {pending && (
          <dl className="grid grid-cols-2 gap-y-2 border-t border-rule pt-4 text-sm">
            <dt className="text-ink-muted">Exported</dt>
            <dd className="text-ink">{formatDate(pending.exportedAt)}</dd>
            <dt className="text-ink-muted">Learning records</dt>
            <dd className="font-mono text-ink tabular-nums">{recordCount}</dd>
          </dl>
        )}
      </Dialog>
    </div>
  );
}
