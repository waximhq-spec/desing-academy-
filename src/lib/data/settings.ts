import { z } from "zod";

/**
 * SETTINGS — small device preferences.
 * localStorage is the single source of truth for these (ADR-9).
 * Learning records never go here; they live in IndexedDB (records.ts).
 *
 * One key holds one validated JSON object. Reads never throw: missing,
 * blocked or corrupted storage falls back to defaults.
 */

export const SETTINGS_KEY = "da.settings";

export const settingsSchema = z.object({
  schemaVersion: z.literal(1),
  showSystemOverlay: z.boolean(),
  lastBackupAt: z.iso.datetime().nullable(),
});

export type Settings = z.infer<typeof settingsSchema>;
export type SettingsPatch = Partial<Omit<Settings, "schemaVersion">>;

export const defaultSettings: Settings = Object.freeze({
  schemaVersion: 1,
  showSystemOverlay: false,
  lastBackupAt: null,
});

type Listener = () => void;
const listeners = new Set<Listener>();
let cache: Settings | null = null;

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    const storage = window.localStorage;
    const probe = "__da_probe";
    storage.setItem(probe, "1");
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

function parse(raw: string | null): Settings {
  if (!raw) return defaultSettings;
  try {
    const result = settingsSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

/** Current settings. Stable object identity until something changes. */
export function readSettings(): Settings {
  if (cache) return cache;
  cache = parse(getStorage()?.getItem(SETTINGS_KEY) ?? null);
  return cache;
}

/** Settings as rendered on the server and before hydration. */
export function serverSettings(): Settings {
  return defaultSettings;
}

function persist(next: Settings): Settings {
  const validated = settingsSchema.parse(next);
  getStorage()?.setItem(SETTINGS_KEY, JSON.stringify(validated));
  cache = validated;
  listeners.forEach((listener) => listener());
  return validated;
}

export function updateSettings(patch: SettingsPatch): Settings {
  return persist({ ...readSettings(), ...patch });
}

/** Replace all settings, e.g. from a backup. Throws if invalid. */
export function replaceSettings(next: Settings): Settings {
  return persist(next);
}

export function isSettingsStorageAvailable(): boolean {
  return getStorage() !== null;
}

/** Subscribe to changes made in this tab or another tab. */
export function subscribeSettings(listener: Listener): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== SETTINGS_KEY && event.key !== null) return;
    cache = null;
    listener();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

/** Test helper: forget the in-memory copy. */
export function resetSettingsCache(): void {
  cache = null;
}
