import type { Metadata } from "next";
import { ComingSoon } from "@/features/shell";

export const metadata: Metadata = { title: "Professor" };

export default function ProfessorPage() {
  return <ComingSoon areaId="professor" />;
}
