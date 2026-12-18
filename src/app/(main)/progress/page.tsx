import type { Metadata } from "next";
import { ComingSoon } from "@/features/shell";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return <ComingSoon areaId="progress" />;
}
