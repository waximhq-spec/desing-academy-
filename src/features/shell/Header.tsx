"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { areas, site, type Area } from "@/strings/en";
import { OverlayToggle } from "@/features/system-overlay";
import { cx } from "@/lib/utils/cx";

const focusRing = "is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid";

/**
 * The route a path stands for. The static review preview serves pages as
 * `…/labs.html`, with nested routes flattened (`system--lesson.html`); this
 * maps those back to `/labs` and `/system/lesson`, so the header renders the
 * same on server and client in both settings.
 */
export function routeOf(pathname: string): string {
  const file = pathname.match(/\/([a-z0-9-]+)\.html$/)?.[1];
  if (!file) return pathname;
  return file === "index" ? "/" : `/${file.split("--").join("/")}`;
}

export function isCurrent(area: Area, pathname: string) {
  return area.href === "/" ? pathname === "/" : pathname === area.href || pathname.startsWith(`${area.href}/`);
}

const primary = areas.filter((a) => a.group === "primary");
const utility = areas.filter((a) => a.group === "utility");

/**
 * Masthead, set like a journal: wordmark and utilities on the first line,
 * the primary sections on a ruled second line. Below 1024px the sections
 * move into a menu that opens as a typographic index.
 */
export function Header() {
  const pathname = routeOf(usePathname());
  // The menu remembers the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn === pathname;
  const setMenuOpen = (open: boolean) => setOpenOn(open ? pathname : null);
  const menuId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header className="border-b border-ink bg-paper">
      <div className="page-container flex items-center justify-between gap-4 py-4">
        <NextLink href="/" className={cx("flex items-baseline gap-4 text-ink", focusRing)}>
          <span className="font-serif text-xl font-medium tracking-heading">{site.name}</span>
          <span className="hidden text-sm text-ink-muted md:inline">{site.tagline}</span>
        </NextLink>

        <div className="hidden items-center gap-6 lg:flex">
          <nav aria-label="Utilities">
            <ul className="flex items-center gap-6">
              {utility.map((area) => (
                <li key={area.id}>
                  <NavLink area={area} current={isCurrent(area, pathname)} variant="utility" />
                </li>
              ))}
            </ul>
          </nav>
          <OverlayToggle />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <OverlayToggle compact />
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen(!menuOpen)}
            className={cx(
              "inline-flex items-center gap-2 rounded-sm border border-ink px-3 py-2 text-sm font-medium text-ink transition-quiet is-hover:bg-ink is-hover:text-paper",
              focusRing,
            )}
          >
            {menuOpen ? site.closeMenu : site.menu}
          </button>
        </div>
      </div>

      <nav aria-label="Sections" className="hidden border-t border-rule lg:block">
        <ul className="page-container flex items-center gap-8">
          {primary.map((area) => (
            <li key={area.id}>
              <NavLink area={area} current={isCurrent(area, pathname)} variant="primary" />
            </li>
          ))}
        </ul>
      </nav>

      <nav id={menuId} aria-label="Menu" hidden={!menuOpen} className="border-t border-rule lg:hidden">
        <ul className="page-container flex flex-col py-4">
          {areas.map((area) => (
            <li key={area.id} className="border-b border-rule last:border-b-0">
              <NavLink area={area} current={isCurrent(area, pathname)} variant="menu" />
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function NavLink({
  area,
  current,
  variant,
}: {
  area: Area;
  current: boolean;
  variant: "primary" | "utility" | "menu";
}) {
  const styles = {
    primary: cx(
      "-mb-px block border-b-2 py-3 text-sm font-medium transition-quiet",
      current ? "border-accent text-ink" : "border-transparent text-ink-muted is-hover:text-ink",
    ),
    utility: cx(
      "block py-2 text-sm font-medium underline-offset-4 transition-quiet",
      current ? "text-ink underline decoration-accent decoration-2" : "text-ink-muted is-hover:text-ink",
    ),
    menu: cx(
      "flex items-baseline justify-between gap-4 py-3 font-serif text-2xl tracking-heading transition-quiet",
      current ? "text-accent" : "text-ink is-hover:text-accent",
    ),
  }[variant];
  return (
    <NextLink href={area.href} aria-current={current ? "page" : undefined} className={cx(styles, focusRing)}>
      {area.label}
      {variant === "menu" && current && <span className="font-sans text-xs text-ink-muted">Current</span>}
    </NextLink>
  );
}
