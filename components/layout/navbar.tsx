"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageSquare,
  Sparkles,
  UserCircle2,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getDefaultPanelPath, useAuth } from "@/features/auth";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

const NAV_ICONS: Record<string, LucideIcon> = {
  "/courses": BookOpen,
  "/live-classes": Video,
  "/discussions": MessageSquare,
  "/podcasts": Headphones,
  "/placement-tests": ClipboardCheck,
  "/instructors": Users,
};

function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {siteConfig.navItems.map((item) => {
        const isActive = pathname.startsWith(item.href);
        const Icon = NAV_ICONS[item.href];

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all",
              isActive
                ? "bg-primary/12 text-primary shadow-2xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {Icon && (
              <Icon
                className={cn(
                  "size-4 shrink-0",
                  isActive ? "text-primary" : "text-muted-foreground",
                )}
              />
            )}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    router.push("/auth/login");
  }

  return (
    <div className="sticky top-0 z-40">
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-2.5 px-4 py-2 text-center text-xs font-medium sm:text-sm">
          <Bell className="size-4 shrink-0" />
          <span>
            جشنواره یادگیری زبان شروع شد! تا ۳۰٪ تخفیف ویژه دوره‌های انگلیسی و
            آلمانی + پیش‌نمایش رایگان جلسات اول
          </span>
        </div>
      </div>

      <header className="border-b border-border bg-card/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="group flex shrink-0 items-center gap-2.5 text-lg font-extrabold tracking-tight text-foreground"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:scale-105">
                <GraduationCap className="size-5" />
              </span>
              <span>
                آکادمی <span className="text-primary">زبان</span>
              </span>
            </Link>

            <Suspense fallback={null}>
              <NavLinks />
            </Suspense>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {user ? (
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="hidden h-8 gap-1.5 px-3 text-xs xl:inline-flex"
                >
                  <Sparkles className="size-3.5 text-primary" />
                  {user.freeDiscussionCredits} اعتبار
                </Badge>

                <Button
                  variant="outline"
                  size="sm"
                  render={<Link href={getDefaultPanelPath(user.roles)} />}
                  className="gap-2 px-4"
                >
                  <LayoutDashboard className="size-4 text-primary" />
                  <span className="hidden sm:inline">پنل کاربری</span>
                </Button>

                <div className="hidden h-9 items-center gap-2 rounded-xl border border-border bg-muted/40 px-3.5 text-xs font-semibold md:flex">
                  <UserCircle2 className="size-4 text-primary" />
                  <span className="max-w-28 truncate">{user.fullName}</span>
                </div>

                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleLogout}
                  aria-label="خروج از حساب"
                >
                  <LogOut className="size-4 text-muted-foreground" />
                </Button>
              </div>
            ) : (
              <Button
                size="default"
                render={<Link href="/auth/login" />}
                className="gap-2 rounded-xl px-5 shadow-xs"
              >
                <LogIn className="size-4" />
                ورود / ثبت‌نام
              </Button>
            )}
          </div>
        </div>
      </header>
    </div>
  );
}
