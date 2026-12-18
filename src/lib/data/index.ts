/**
 * The data-access layer: the ONLY module allowed to touch localStorage
 * or IndexedDB (enforced by tests/unit/data-boundary.test.ts).
 *
 *   settings  → localStorage  (small settings; single source of truth)
 *   records   → IndexedDB     (learning records and images)
 *   backup    → both, through the two modules above
 */

export {
  defaultSettings,
  readSettings,
  updateSettings,
  isSettingsStorageAvailable,
  type Settings,
  type SettingsPatch,
} from "./settings";
export { useSettings } from "./useSettings";
export {
  createRecord,
  touchRecord,
  collection,
  isRecordStorageAvailable,
  type BaseRecord,
  type Collection,
} from "./records";
export {
  createBackup,
  serializeBackup,
  parseBackup,
  applyBackup,
  backupFileName,
  markBackedUp,
  type Backup,
} from "./backup";
export { requestPersistentStorage, estimateStorage, type PersistenceState } from "./storage";
