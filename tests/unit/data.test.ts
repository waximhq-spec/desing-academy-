import { beforeEach, describe, expect, it, vi } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import {
  SETTINGS_KEY,
  defaultSettings,
  readSettings,
  resetSettingsCache,
  subscribeSettings,
  updateSettings,
} from "@/lib/data/settings";
import {
  collection,
  collectionNames,
  createRecord,
  openDatabase,
  replaceCollections,
  type Migration,
} from "@/lib/data/records";
import { applyBackup, createBackup, parseBackup, serializeBackup } from "@/lib/data/backup";

beforeEach(() => {
  localStorage.clear();
  resetSettingsCache();
  globalThis.indexedDB = new IDBFactory();
});

describe("settings (localStorage — single source of truth)", () => {
  it("returns defaults when nothing is stored", () => {
    expect(readSettings()).toEqual(defaultSettings);
  });

  it("falls back to defaults on corrupted or invalid data", () => {
    localStorage.setItem(SETTINGS_KEY, "{not json");
    expect(readSettings()).toEqual(defaultSettings);
    resetSettingsCache();
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ schemaVersion: 1, showSystemOverlay: "yes" }));
    expect(readSettings()).toEqual(defaultSettings);
  });

  it("persists updates under one key and notifies subscribers", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeSettings(listener);
    updateSettings({ showSystemOverlay: true });
    expect(JSON.parse(localStorage.getItem(SETTINGS_KEY)!)).toMatchObject({ showSystemOverlay: true });
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("keeps object identity stable until something changes", () => {
    expect(readSettings()).toBe(readSettings());
  });

  it("never writes settings into IndexedDB", async () => {
    updateSettings({ showSystemOverlay: true });
    expect(await collectionNames()).toEqual([]);
  });
});

const testMigrations: Migration[] = [
  { version: 2, description: "test store", upgrade: (db) => db.createObjectStore("notes", { keyPath: "id" }) },
];

describe("records (IndexedDB — learning records only)", () => {
  it("M1 creates the database with no collections", async () => {
    const db = await openDatabase();
    expect(db).not.toBeNull();
    expect(Array.from(db!.objectStoreNames)).toEqual([]);
    db!.close();
  });

  it("creates records with id, timestamps and schema version", () => {
    const record = createRecord({ text: "hello" });
    expect(record.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(record.createdAt).toBe(record.updatedAt);
    expect(record.schemaVersion).toBe(1);
  });

  it("supports get, list, put and remove through a collection", async () => {
    const notes = collection<ReturnType<typeof createRecord<{ text: string }>>>("notes", {
      migrations: testMigrations,
    });
    const a = await notes.put(createRecord({ text: "a" }));
    await notes.put(createRecord({ text: "b" }));
    expect((await notes.get(a.id))?.text).toBe("a");
    expect(await notes.list()).toHaveLength(2);
    await notes.remove(a.id);
    expect(await notes.list()).toHaveLength(1);
  });

  it("rejects unknown collections without changing anything", async () => {
    const opts = { migrations: testMigrations };
    await collection("notes", opts).put(createRecord({ text: "keep" }));
    await expect(replaceCollections({ notes: [], unknown: [] }, opts)).rejects.toThrow(/Unknown collections/);
    expect(await collection("notes", opts).list()).toHaveLength(1);
  });
});

describe("backup", () => {
  it("round-trips settings and records", async () => {
    const opts = { migrations: testMigrations };
    updateSettings({ showSystemOverlay: true });
    await collection("notes", opts).put(createRecord({ text: "saved" }));
    const text = serializeBackup(await createBackup(opts));

    updateSettings({ showSystemOverlay: false });
    await replaceCollections({ notes: [] }, opts);

    const parsed = await parseBackup(text, opts);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    await applyBackup(parsed.backup, opts);
    expect(readSettings().showSystemOverlay).toBe(true);
    expect(await collection("notes", opts).list()).toHaveLength(1);
    expect(readSettings().lastBackupAt).toBe(parsed.backup.exportedAt);
  });

  it.each([
    ["not JSON", "{oops", /not valid JSON/],
    ["another file", JSON.stringify({ hello: "world" }), /not a Design Academy backup/],
    ["a future version", JSON.stringify({ format: "design-academy-backup", version: 99 }), /cannot read/],
    [
      "a damaged backup",
      JSON.stringify({ format: "design-academy-backup", version: 1, exportedAt: "x", settings: {}, collections: {} }),
      /damaged or incomplete/,
    ],
  ])("rejects %s with a readable message", async (_name, text, message) => {
    const result = await parseBackup(text);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(message);
  });

  it("rejects data for collections this version does not have", async () => {
    const backup = await createBackup();
    const text = JSON.stringify({
      ...backup,
      collections: { mystery: [createRecord({})] },
    });
    const result = await parseBackup(text);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/mystery/);
  });

  it("an invalid import changes nothing", async () => {
    updateSettings({ showSystemOverlay: true });
    const before = localStorage.getItem(SETTINGS_KEY);
    const result = await parseBackup("{broken");
    expect(result.ok).toBe(false);
    expect(localStorage.getItem(SETTINGS_KEY)).toBe(before);
  });
});
