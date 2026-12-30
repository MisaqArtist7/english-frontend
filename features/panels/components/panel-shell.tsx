"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  GraduationCap,
  Headphones,
  Layers,
  Music,
  Quote,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  getDefaultPanelPath,
  getPrimaryRole,
  isAllowedPanelPath,
  useAuth,
  type RoleName,
} from "@/features/auth";
import { cn } from "@/lib/utils";

interface PanelNavItem {
  href: string;
  label: string;
  description: string;
  icon: typeof BookOpen;
  ownerRole: RoleName;
  exact?: boolean;
}

const PANEL_LINKS: PanelNavItem[] = [
  {
    href: "/panel/student",
    label: "پنل هنرجو",
    description: "دوره‌ها، رزروها، سفارش‌ها و تعیین سطح",
    icon: BookOpen,
    ownerRole: "student",
    exact: true,
  },
  {
    href: "/panel/instructor",
    label: "پنل استاد",
    description: "مدیریت دوره، کلاس زنده، دیسکاشن و پادکست",
    icon: GraduationCap,
    ownerRole: "instructor",
    exact: true,
  },
  {
    href: "/panel/instructor/courses",
    label: "مدیریت دوره‌ها",
    description: "افزودن دوره، آپلود ویدیو و مدیریت جلسات",
    icon: BookOpen,
    ownerRole: "instructor",
  },
  {
    href: "/panel/instructor/podcasts",
    label: "مدیریت پادکست‌ها",
    description: "افزودن، ویرایش و انتشار اپیزودهای پادکست",
    icon: Headphones,
    ownerRole: "instructor",
  },
  {
    href: "/panel/instructor/books",
    label: "مدیریت کتابخانه",
    description: "آپلود کتاب‌های PDF/EPUB و فایل صوتی",
    icon: BookMarked,
    ownerRole: "instructor",
  },
  {
    href: "/panel/instructor/expressions",
    label: "اصطلاحات و ضرب‌المثل‌ها",
    description: "ثبت و ویرایش Idioms و Proverbs",
    icon: Quote,
    ownerRole: "instructor",
  },
  {
    href: "/panel/instructor/music",
    label: "مدیریت موسیقی‌ها",
    description: "آپلود آهنگ، متن و ترجمه فارسی",
    icon: Music,
    ownerRole: "instructor",
  },
  {
    href: "/panel/instructor/flashcards",
    label: "مدیریت فلش‌کارت‌ها",
    description: "ثبت واژگان با معنی و چند مثال",
    icon: Layers,
    ownerRole: "instructor",
  },
  {
    href: "/panel/admin",
    label: "پنل مدیریت (ادمین)",
    description: "تایید فیش‌ها، کوپن‌ها، دیدگاه‌ها و اساتید",
    icon: ShieldCheck,
    ownerRole: "admin",
    exact: true,
  },
  {
    href: "/panel/admin/courses",
    label: "مدیریت دوره‌ها",
    description: "افزودن دوره، مدیریت جلسات، انتشار و حذف",
    icon: BookOpen,
    ownerRole: "admin",
  },
  {
    href: "/panel/admin/podcasts",
    label: "مدیریت پادکست‌ها",
    description: "افزودن، ویرایش، انتشار و حذف پادکست‌ها",
    icon: Headphones,
    ownerRole: "admin",
  },
  {
    href: "/panel/admin/books",
    label: "مدیریت کتابخانه",
    description: "آپلود، ویرایش، انتشار و حذف کتاب‌ها",
    icon: BookMarked,
    ownerRole: "admin",
  },
  {
    href: "/panel/admin/expressions",
    label: "اصطلاحات و ضرب‌المثل‌ها",
    description: "مدیریت Idioms و Proverbs سایت",
    icon: Quote,
    ownerRole: "admin",
  },
  {
    href: "/panel/admin/music",
    label: "مدیریت موسیقی‌ها",
    description: "آپلود آهنگ، متن، ترجمه و حذف",
    icon: Music,
    ownerRole: "admin",
  },
  {
    href: "/panel/admin/flashcards",
    label: "مدیریت فلش‌کارت‌ها",
    description: "ثبت، ویرایش و حذف فلش‌کارت‌ها",
    icon: Layers,
    ownerRole: "admin",
  },
  {
    href: "/panel/admin/users",
    label: "مدیریت کاربران و دسترسی‌ها",
    description: "لیست کل کاربران و تغییر سطح دسترسی",
    icon: Users,
    ownerRole: "admin",
  },
];

const ROLE_LABELS: Record<RoleName, string> = {
  student: "هنرجو",
  instructor: "استاد",
  admin: "ادمین",
};

function PanelNav({ roles }: { roles: RoleName[] }) {
  const pathname = usePathname();
  const primaryRole = getPrimaryRole(roles);

  const visibleLinks = PANEL_LINKS.filter(
    (item) => item.ownerRole === primaryRole,
  );

  return (
    <nav className="space-y-1.5">
      {visibleLinks.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-start gap-3 rounded-2xl border p-3.5 transition-all",
              active
                ? "border-primary/40 bg-primary/10 text-primary shadow-xs"
                : "border-transparent bg-card hover:border-border hover:bg-muted/60",
            )}
          >
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-xl",
                active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground">{item.label}</p>
              <p className="line-clamp-1 text-xs text-muted-foreground">
                {item.description}
              </p>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}

function PanelContentGuard({
  roles,
  children,
}: {
  roles: RoleName[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const allowed = isAllowedPanelPath(pathname, roles);

  useEffect(() => {
    if (!allowed) {
      router.replace(getDefaultPanelPath(roles));
    }
  }, [allowed, roles, router]);

  if (!allowed) {
    return (
      <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted/40" />
    );
  }

  return <>{children}</>;
}

export function PanelShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/auth/login");
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted/40" />
      </div>
    );
  }

  const primaryRole = getPrimaryRole(user.roles);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
      <aside className="space-y-4 lg:col-span-3">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/12 text-primary">
              <UserCircle2 className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-foreground">
                {user.fullName}
              </p>
              <p className="truncate font-mono text-xs text-muted-foreground">
                {user.phone}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border pt-3">
            <Badge variant="secondary">
              {ROLE_LABELS[primaryRole] ?? primaryRole}
            </Badge>
            {primaryRole === "student" && (
              <Badge variant="outline" className="gap-1">
                <Sparkles className="size-3 text-primary" />
                {user.freeDiscussionCredits} اعتبار
              </Badge>
            )}
          </div>
        </div>

        <Suspense fallback={null}>
          <PanelNav roles={user.roles} />
        </Suspense>
      </aside>

      <section className="min-w-0 lg:col-span-9">
        <Suspense
          fallback={
            <div className="h-72 animate-pulse rounded-2xl border border-border bg-muted/40" />
          }
        >
          <PanelContentGuard roles={user.roles}>{children}</PanelContentGuard>
        </Suspense>
      </section>
    </div>
  );
}
