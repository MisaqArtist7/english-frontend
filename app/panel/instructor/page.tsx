import type { Metadata } from "next";
import { InstructorPanel } from "@/features/panels";

export const metadata: Metadata = {
  title: "پنل استاد | وکالین",
};

export default function InstructorPanelPage() {
  return <InstructorPanel />;
}
