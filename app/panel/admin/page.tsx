import type { Metadata } from "next";
import { AdminPanel } from "@/features/panels";

export const metadata: Metadata = {
  title: "پنل مدیریت (ادمین) | وکالین",
};

export default function AdminPanelPage() {
  return <AdminPanel />;
}
