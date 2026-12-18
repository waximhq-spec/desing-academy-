import type { Metadata } from "next";
import { ComingSoon } from "@/features/shell";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return <ComingSoon areaId="learn" />;
}
