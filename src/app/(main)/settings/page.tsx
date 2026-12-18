import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageHeader } from "@/features/shell";
import { BackupPanel, DisplayPanel, StoragePanel } from "@/features/backup";
import { Heading, Text } from "@/design-system/components";
import { areas, settingsText as t } from "@/strings/en";

export const metadata: Metadata = { title: "Settings" };

const area = areas.find((a) => a.id === "settings")!;

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="page-grid gap-y-6 border-t border-rule py-8 first:border-t-0">
      <div className="col-span-4 flex flex-col gap-3 md:col-span-3 lg:col-span-4">
        <Heading level={3} id={id}>
          {title}
        </Heading>
        {lead && (
          <Text variant="small" tone="muted">
            {lead}
          </Text>
        )}
      </div>
      <div className="col-span-4 md:col-span-5 lg:col-span-7 lg:col-start-6">{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title={area.title} lead={area.lead} />
      <div className="page-container pt-4">
        <Section id="display" title={t.displayTitle}>
          <DisplayPanel />
        </Section>
        <Section id="backup" title={t.backupTitle} lead={t.backupLead}>
          <BackupPanel />
        </Section>
        <Section id="storage" title={t.storageTitle}>
          <StoragePanel />
        </Section>
      </div>
    </>
  );
}
