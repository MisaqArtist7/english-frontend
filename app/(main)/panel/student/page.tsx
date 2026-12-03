import type { Metadata } from "next";
import { StudentPanel } from "@/features/panels";

export const metadata: Metadata = {
  title: "پنل دانشجو | وکالین",
};

export default function StudentPanelPage() {
  return <StudentPanel />;
}
