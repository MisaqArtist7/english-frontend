import type { Metadata } from "next";
import { AdminUsersPanel } from "@/features/panels";

export const metadata: Metadata = {
  title: "مدیریت کاربران و دسترسی‌ها | پنل ادمین وکالین",
};

export default function AdminUsersPage() {
  return <AdminUsersPanel />;
}
