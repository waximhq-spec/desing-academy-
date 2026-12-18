import { z } from "zod";
import { readSettings, replaceSettings, settingsSchema, updateSettings } from "./settings";
import {
  baseRecordSchema,
  collectionNames,
  dumpCollections,
  replaceCollections,
  type DatabaseOptions,
} from "./records";

/**
 * BACKUP — one JSON file holding settings (from localStorage) and every
 * learning-record collection (from IndexedDB). Import is validated in full
 * before anything is written, so an invalid file changes nothing.
 */

export const BACKUP_FORMAT = "design-academy-backup";
export const BACKUP_VERSION = 1;

export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.iso.datetime(),
  settings: settingsSchema,
  collections: z.record(z.string(), z.array(baseRecordSchema.loose())),
});

export type Backup = z.infer<typeof backupSchema>;

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

export async function createBackup(options: DatabaseOptions = {}): Promise<Backup> {
  const exportedAt = new Date().toISOString();
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt,
    settings: { ...readSettings(), lastBackupAt: exportedAt },
    collections: (await dumpCollections(options)) as Backup["collections"],
  };
}

export function serializeBackup(backup: Backup): string {
  return JSON.stringify(backup, null, 2);
}

export function backupFileName(date = new Date()): string {
  return `design-academy-backup-${date.toISOString().slice(0, 10)}.json`;
}

/** Validate a backup file's text. Never throws; returns a readable error instead. */
export async function parseBackup(text: string, options: DatabaseOptions = {}): Promise<ParseResult> {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "This file is not valid JSON, so it cannot be a Design Academy backup." };
  }
  if (typeof json !== "object" || json === null || (json as { format?: unknown }).format !== BACKUP_FORMAT) {
    return { ok: false, error: "This file is not a Design Academy backup." };
  }
  if ((json as { version?: unknown }).version !== BACKUP_VERSION) {
    return { ok: false, error: "This backup was made by a version of the app this one cannot read." };
  }
  const result = backupSchema.safeParse(json);
  if (!result.success) {
    const where = result.error.issues[0]?.path.join(".") || "file";
    return { ok: false, error: `This backup is damaged or incomplete (problem at “${where}”). Nothing was changed.` };
  }
  const known = await collectionNames(options);
  const unknown = Object.keys(result.data.collections).filter((name) => !known.includes(name));
  if (unknown.length > 0) {
    return {
      ok: false,
      error: `This backup contains data this version of the app does not recognise (${unknown.join(", ")}). Nothing was changed.`,
    };
  }
  return { ok: true, backup: result.data };
}

/** Apply a validated backup: records first (one transaction), then settings. */
export async function applyBackup(backup: Backup, options: DatabaseOptions = {}): Promise<void> {
  await replaceCollections(backup.collections, options);
  replaceSettings(backup.settings);
}

export function markBackedUp(at: string): void {
  updateSettings({ lastBackupAt: at });
}
