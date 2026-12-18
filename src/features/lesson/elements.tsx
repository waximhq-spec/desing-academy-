import type { ComponentPropsWithoutRef } from "react";
import type { MDXComponents } from "mdx/types";
import { ExternalLink, Heading, Link, Rule } from "@/design-system/components";

/*
 * How plain Markdown inside a lesson is set. Sections supply the h2 titles;
 * authors write ### and #### only (enforced by the content check).
 */
export const elements: MDXComponents = {
  h3: ({ children }) => (
    <Heading level={3} className="mt-4">
      {children}
    </Heading>
  ),
  h4: ({ children }) => (
    <Heading level={4} className="mt-2">
      {children}
    </Heading>
  ),
  p: ({ children }) => <p className="max-w-measure text-base text-ink">{children}</p>,
  ul: ({ children }) => (
    <ul className="flex max-w-measure list-disc flex-col gap-2 ps-6 text-base text-ink">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="flex max-w-measure list-decimal flex-col gap-2 ps-6 text-base text-ink">{children}</ol>
  ),
  li: ({ children }) => <li className="ps-1">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  code: ({ children }) => <code className="font-mono text-sm">{children}</code>,
  blockquote: ({ children }) => (
    <blockquote className="max-w-measure border-s-2 border-rule-strong ps-4 font-serif text-lg italic text-ink">
      {children}
    </blockquote>
  ),
  hr: () => <Rule />,
  a: ({ href = "", children }: ComponentPropsWithoutRef<"a">) =>
    href.startsWith("/") || href.startsWith("#") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <ExternalLink href={href}>{children}</ExternalLink>
    ),
};
