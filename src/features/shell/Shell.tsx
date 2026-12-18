import type { ReactNode } from "react";
import NextLink from "next/link";
import { Header } from "./Header";
import { SystemOverlay } from "@/features/system-overlay";
import { site } from "@/strings/en";
import { linkClass } from "@/design-system/components";

/** The frame around every page: skip link, masthead, main region, colophon, overlay. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col">
      <a
        href="#main"
        className="absolute start-4 -top-24 z-(--z-toast) rounded-sm bg-ink px-4 py-2 text-sm font-medium text-paper focus:top-4"
      >
        {site.skipLink}
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <footer className="mt-24 border-t border-ink">
        <div className="page-container flex flex-col gap-2 py-8 text-xs text-ink-muted md:flex-row md:justify-between">
          <p>{site.footer}</p>
          <p>
            Built on its own design system —{" "}
            <NextLink href="/system" className={linkClass}>
              see how
            </NextLink>
          </p>
        </div>
      </footer>
      <SystemOverlay />
    </div>
  );
}
