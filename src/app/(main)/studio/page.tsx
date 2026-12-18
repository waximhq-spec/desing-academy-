import type { Metadata } from "next";
import { ComingSoon } from "@/features/shell";

export const metadata: Metadata = { title: "Studio" };

export default function StudioPage() {
  return <ComingSoon areaId="studio" />;
}
