"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookMarked,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Headphones,
  LayoutDashboard,
  Library,
  LogIn,
  LogOut,
  MessageCircle,
  MessageSquare,
  Music,
  Quote,
  Sparkles,
  UserRound,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getDefaultPanelPath, getPrimaryRole, useAuth } from "@/features/auth";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";
import { ThemeToggle } from "./theme-toggle";

const NAV_ICONS: Record<string, LucideIcon> = {
  "/courses": BookOpen,
  "/live-classes": Video,
  "/discussions": MessageSquare,
  "/podcasts": Headphones,
  "/placement-tests": ClipboardCheck,
  "/instructors": Users,
};

const FREE_RESOURCES_ITEMS = [
  {
    href: "/books",
    label: "دانلود کتاب‌ها",
    description: "کتاب‌های داستان، آیلتس و گرامر (PDF)",
    icon: BookMarked,
  },
  {
    href: "/idioms",
    label: "اصطلاحات و عبارات (Chunks)",
    description: "Idioms & Chunks با تلفظ و مثال",
    icon: Sparkles,
  },
  {
    href: "/proverbs",
    label: "ضرب‌المثل‌ها",
    description: "Proverbs همراه با معادل فارسی",
    icon: Quote,
  },
  {
    href: "/podcasts",
    label: "پادکست‌های آموزشی",
    description: "تقویت شنیداری با متن کامل",
    icon: Headphones,
  },
  {
    href: "/music",
    label: "موسیقی و متن آهنگ",
    description: "Lyrics دوزبانه + بازی جای خالی",
    icon: Music,
  },
  {
    href: "/chat",
    label: "چت تمرین زبان",
    description: "گروه مکالمه با هم‌سطح‌های خودت",
    icon: MessageCircle,
  },
] as const;

function NavLinks() {
  const pathname = usePathname();
  const [resourcesOpen, setResourcesOpen] = useState(false);

  const isResourcesActive = FREE_RESOURCES_ITEMS.some((item) =>
    pathname.startsWith(item.href),
  );

  return (
    <nav className="hidden items-center gap-1 lg:flex">
      {/* Free Resources Dropdown (First for high visibility) */}
      <div
        className="relative"
        onMouseEnter={() => setResourcesOpen(true)}
        onMouseLeave={() => setResourcesOpen(false)}
      >
        <button
          type="button"
          onClick={() => setResourcesOpen((prev) => !prev)}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-all xl:px-3.5 xl:text-sm",
            isResourcesActive || resourcesOpen
              ? "bg-primary/12 text-primary shadow-2xs"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Library className="size-4 shrink-0" />
          <span>منابع رایگان</span>
          <ChevronDown
            className={cn(
              "size-3.5 transition-transform",
              resourcesOpen && "rotate-180",
            )}
          />
        </button>

        {resourcesOpen && (
          <div className="absolute top-full right-0 z-50 w-72 pt-2">
            <div className="space-y-1 rounded-2xl border border-border bg-popover p-2 shadow-xl">
              {FREE_RESOURCES_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setResourcesOpen(false)}
                    className={cn(
                      "flex items-start gap-3 rounded-xl p-2.5 transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-muted",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {siteConfig.navItems
        .filter((item) => item.href !== "/podcasts")
        .map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = NAV_ICONS[item.href];

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-all xl:px-3.5 xl:text-sm",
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
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    setMenuOpen(false);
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
          <div className="flex items-center gap-6">
            <Link href="/" aria-label="صفحه اصلی وکالین">
              <BrandLogo />
            </Link>

            <Suspense fallback={null}>
              <NavLinks />
            </Suspense>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            {user ? (
              <div
                className="relative"
                onMouseEnter={() => setMenuOpen(true)}
                onMouseLeave={() => setMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-label="منوی حساب کاربری"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 text-foreground transition-all hover:border-primary/40 hover:bg-muted"
                >
                  <span className="flex size-7 items-center justify-center rounded-lg bg-primary/12 text-primary">
                    <UserRound className="size-4" />
                  </span>
                  <span className="hidden max-w-28 truncate text-xs font-semibold sm:inline">
                    {user.fullName}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-3.5 text-muted-foreground transition-transform duration-200",
                      menuOpen && "rotate-180",
                    )}
                  />
                </button>

                {/* Hover bridge + dropdown panel */}
                <div
                  className={cn(
                    "absolute left-0 top-full z-50 w-64 pt-2 transition-all duration-200",
                    menuOpen
                      ? "pointer-events-auto translate-y-0 opacity-100"
                      : "pointer-events-none -translate-y-1 opacity-0",
                  )}
                >
                  <div className="overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl">
                    <div className="border-b border-border bg-muted/30 p-3.5">
                      <p className="truncate text-sm font-bold text-foreground">
                        {user.fullName}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                        {user.phone}
                      </p>
                      {getPrimaryRole(user.roles) === "student" && (
                        <div className="mt-2.5 flex items-center justify-between rounded-xl bg-primary/10 px-3 py-1.5 text-xs">
                          <span className="flex items-center gap-1.5 font-medium text-foreground">
                            <Sparkles className="size-3.5 text-primary" />
                            اعتبار مکالمه آزاد
                          </span>
                          <Badge className="font-mono">
                            {user.freeDiscussionCredits}
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1 p-2">
                      <Link
                        href={getDefaultPanelPath(user.roles)}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                      >
                        <LayoutDashboard className="size-4 text-primary" />
                        <span>
                          {getPrimaryRole(user.roles) === "admin"
                            ? "ورود به پنل مدیریت"
                            : getPrimaryRole(user.roles) === "instructor"
                              ? "ورود به پنل استاد"
                              : "ورود به پنل هنرجو"}
                        </span>
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
                      >
                        <LogOut className="size-4" />
                        <span>خروج از حساب</span>
                      </button>
                    </div>
                  </div>
                </div>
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
