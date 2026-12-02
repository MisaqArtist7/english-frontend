import { Suspense } from "react";
import type { Metadata } from "next";
import { VerifyOtpForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "تایید کد یکبارمصرف | آکادمی زبان",
};

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="h-96 w-full max-w-md animate-pulse rounded-2xl border border-border bg-card" />
      }
    >
      <VerifyOtpForm />
    </Suspense>
  );
}
