import type { Metadata } from "next";
import { ComingSoon } from "@/features/shell";

export const metadata: Metadata = { title: "Labs" };

export default function LabsPage() {
  return <ComingSoon areaId="labs" />;
}
