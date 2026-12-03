"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDefaultPanelPath, useAuth } from "@/features/auth";

export default function PanelIndexPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/auth/login");
      return;
    }
    router.replace(getDefaultPanelPath(user.roles));
  }, [isLoading, user, router]);

  return (
    <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40" />
  );
}
