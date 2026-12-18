import type { Metadata } from "next";
import { Shell, PageHeader } from "@/features/shell";
import { Link } from "@/design-system/components";
import { notFound as text } from "@/strings/en";

export const metadata: Metadata = { title: text.title };

export default function NotFound() {
  return (
    <Shell>
      <PageHeader title={text.title} lead={text.lead} />
      <div className="page-container pt-8">
        <Link href="/">{text.back}</Link>
      </div>
    </Shell>
  );
}
