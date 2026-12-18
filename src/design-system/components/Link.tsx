import NextLink from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

export const linkClass =
  "text-ink underline decoration-accent decoration-1 underline-offset-4 transition-quiet " +
  "is-hover:decoration-2 is-hover:text-accent " +
  "is-focus:outline-2 is-focus:outline-offset-2 is-focus:outline-accent is-focus:outline-solid";

type LinkProps = Omit<ComponentProps<typeof NextLink>, "className"> & {
  className?: string;
  children: ReactNode;
  demoState?: string;
};

/** In-app link. External links use <ExternalLink>. */
export function Link({ className, demoState, children, ...rest }: LinkProps) {
  return (
    <NextLink data-state={demoState} className={cx(linkClass, className)} {...rest}>
      {children}
    </NextLink>
  );
}

export function ExternalLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} className={cx(linkClass, className)} rel="noreferrer noopener" target="_blank">
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}
