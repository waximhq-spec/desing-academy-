"use client";

import { useSettings } from "@/lib/data";
import { SegmentedControl } from "@/design-system/components";
import { settingsText as t } from "@/strings/en";

export function DisplayPanel() {
  const [settings, update] = useSettings();
  return (
    <div className="flex flex-col gap-2">
      <SegmentedControl
        legend={t.overlayLabel}
        options={[
          { value: "off", label: "Off" },
          { value: "on", label: "On" },
        ]}
        value={settings.showSystemOverlay ? "on" : "off"}
        onChange={(v) => update({ showSystemOverlay: v === "on" })}
      />
      <p className="text-sm text-ink-muted">{t.overlayHint}</p>
    </div>
  );
}
