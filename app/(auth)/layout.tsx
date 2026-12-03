import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute -top-28 -left-28 size-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-28 -bottom-28 size-96 rounded-full bg-primary/8 blur-3xl" />

      <div className="relative z-10 mb-8 flex w-full max-w-md items-center justify-between">
        <Link href="/" aria-label="بازگشت به صفحه اصلی وکالین">
          <BrandLogo />
        </Link>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowRight className="size-3.5" />
            خانه
          </Link>
        </div>
      </div>

      <main className="relative z-10 flex w-full justify-center">
        {children}
      </main>
    </div>
  );
}
