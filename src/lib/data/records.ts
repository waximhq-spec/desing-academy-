import { openDB, type IDBPDatabase, type IDBPTransaction } from "idb";
import { z } from "zod";

/**
 * RECORDS — learning records and uploaded images, stored in IndexedDB.
 * Settings never go here (they live in localStorage, settings.ts).
 *
 * M1 builds the infrastructure only: no collections exist yet. Each later
 * milestone adds its collections by appending a migration below
 * (e.g. M2 adds `lessonProgress`).
 */

export const DB_NAME = "design-academy";

export type Migration = {
  version: number;
  description: string;
  upgrade: (db: IDBPDatabase, tx: IDBPTransaction<unknown, string[], "versionchange">) => void;
};

/** Ordered list of schema changes. Empty in M1. */
export const migrations: readonly Migration[] = [];

export const baseRecordSchema = z.object({
  id: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  schemaVersion: z.number().int().positive(),
});

export type BaseRecord = z.infer<typeof baseRecordSchema>;

export function createRecord<T extends object>(data: T, schemaVersion = 1): T & BaseRecord {
  const now = new Date().toISOString();
  return { ...data, id: crypto.randomUUID(), createdAt: now, updatedAt: now, schemaVersion };
}

export function touchRecord<T extends BaseRecord>(record: T): T {
  return { ...record, updatedAt: new Date().toISOString() };
}

export type DatabaseOptions = { name?: string; migrations?: readonly Migration[] };

export function isRecordStorageAvailable(): boolean {
  return typeof indexedDB !== "undefined";
}

/** Opens (and upgrades) the database. Resolves to null where IndexedDB is unavailable. */
export async function openDatabase(options: DatabaseOptions = {}): Promise<IDBPDatabase | null> {
  if (!isRecordStorageAvailable()) return null;
  const list = options.migrations ?? migrations;
  const version = Math.max(1, ...list.map((m) => m.version));
  try {
    return await openDB(options.name ?? DB_NAME, version, {
      upgrade(db, oldVersion, _newVersion, tx) {
        for (const migration of list) {
          if (migration.version > oldVersion) migration.upgrade(db, tx);
        }
      },
    });
  } catch {
    return null;
  }
}

/** A typed collection (object store) with the four operations features need. */
export type Collection<T extends BaseRecord> = {
  get(id: string): Promise<T | undefined>;
  list(): Promise<T[]>;
  put(record: T): Promise<T>;
  remove(id: string): Promise<void>;
};

export function collection<T extends BaseRecord>(storeName: string, options: DatabaseOptions = {}): Collection<T> {
  const db = async () => {
    const opened = await openDatabase(options);
    if (!opened) throw new Error("Local record storage is not available in this browser.");
    return opened;
  };
  return {
    async get(id) {
      return (await (await db()).get(storeName, id)) as T | undefined;
    },
    async list() {
      return (await (await db()).getAll(storeName)) as T[];
    },
    async put(record) {
      await (await db()).put(storeName, record);
      return record;
    },
    async remove(id) {
      await (await db()).delete(storeName, id);
    },
  };
}

/** Every collection and its records (for backups). */
export async function dumpCollections(options: DatabaseOptions = {}): Promise<Record<string, unknown[]>> {
  const db = await openDatabase(options);
  if (!db) return {};
  const out: Record<string, unknown[]> = {};
  for (const name of Array.from(db.objectStoreNames)) out[name] = await db.getAll(name);
  db.close();
  return out;
}

export async function collectionNames(options: DatabaseOptions = {}): Promise<string[]> {
  const db = await openDatabase(options);
  if (!db) return [];
  const names = Array.from(db.objectStoreNames);
  db.close();
  return names;
}

/**
 * Replace the contents of every collection in one transaction, so a failure
 * leaves everything as it was. Unknown collection names are rejected.
 */
export async function replaceCollections(
  data: Record<string, unknown[]>,
  options: DatabaseOptions = {},
): Promise<void> {
  const db = await openDatabase(options);
  const incoming = Object.keys(data);
  if (!db) {
    if (incoming.length > 0) throw new Error("Local record storage is not available in this browser.");
    return;
  }
  const known = Array.from(db.objectStoreNames);
  const unknown = incoming.filter((name) => !known.includes(name));
  if (unknown.length > 0) {
    db.close();
    throw new Error(`Unknown collections: ${unknown.join(", ")}`);
  }
  if (known.length === 0) {
    db.close();
    return;
  }
  const tx = db.transaction(known, "readwrite");
  for (const name of known) {
    const store = tx.objectStore(name);
    await store.clear();
    for (const record of data[name] ?? []) await store.put(record);
  }
  await tx.done;
  db.close();
}
