import { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "ثبت‌نام کاربر جدید | آکادمی زبان",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
