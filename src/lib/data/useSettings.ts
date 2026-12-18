"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  readSettings,
  serverSettings,
  subscribeSettings,
  updateSettings,
  type Settings,
  type SettingsPatch,
} from "./settings";

/** React access to settings. Re-renders on changes in this tab and other tabs. */
export function useSettings(): [Settings, (patch: SettingsPatch) => void] {
  const settings = useSyncExternalStore(subscribeSettings, readSettings, serverSettings);
  const update = useCallback((patch: SettingsPatch) => {
    updateSettings(patch);
  }, []);
  return [settings, update];
}
