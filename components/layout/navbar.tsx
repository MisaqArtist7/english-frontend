"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LogOut, Sparkles, UserCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { AuthDialog, useAuth } from "@/features/auth";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 md:flex">
      {siteConfig.navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-bold text-foreground"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="size-4" />
            </span>
            <span>{siteConfig.name}</span>
          </Link>

          <Suspense fallback={null}>
            <NavLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="hidden gap-1 sm:inline-flex">
                <Sparkles className="size-3 text-primary" />
                {user.freeDiscussionCredits} اعتبار مکالمه
              </Badge>
              <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium">
                <UserCircle2 className="size-4 text-primary" />
                <span className="max-w-28 truncate">{user.fullName}</span>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={logout}
                aria-label="خروج از حساب"
              >
                <LogOut className="size-4 text-muted-foreground" />
              </Button>
            </div>
          ) : (
            <AuthDialog />
          )}
        </div>
      </div>
    </header>
  );
}
