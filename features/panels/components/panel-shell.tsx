"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  UserCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  getDefaultPanelPath,
  hasRole,
  useAuth,
  type RoleName,
} from "@/features/auth";
import { cn } from "@/lib/utils";

interface PanelNavItem {
  href: string;
  label: string;
  description: string;
  icon: typeof BookOpen;
  allowedRoles?: RoleName[];
}

const PANEL_LINKS: PanelNavItem[] = [
  {
    href: "/panel/student",
    label: "پنل دانشجو",
    description: "دوره‌ها، رزروها، سفارش‌ها و تعیین سطح",
    icon: BookOpen,
  },
  {
    href: "/panel/instructor",
    label: "پنل استاد",
    description: "مدیریت دوره، کلاس زنده، دیسکاشن و پادکست",
    icon: GraduationCap,
    allowedRoles: ["instructor", "admin"],
  },
  {
    href: "/panel/admin",
    label: "پنل مدیریت (ادمین)",
    description: "تایید فیش‌ها، کوپن‌ها، دیدگاه‌ها و اساتید",
    icon: ShieldCheck,
    allowedRoles: ["admin"],
  },
];

const ROLE_LABELS: Record<RoleName, string> = {
  student: "دانشجو",
  instructor: "استاد",
  admin: "ادمین",
};

function PanelGuardAndNav({ roles }: { roles: RoleName[] }) {
  const pathname = usePathname();
  const router = useRouter();

  const isAdmin = hasRole(roles, "admin");
  const isInstructor = hasRole(roles, "instructor");

  useEffect(() => {
    if (pathname.startsWith("/panel/admin") && !isAdmin) {
      router.replace(getDefaultPanelPath(roles));
    } else if (
      pathname.startsWith("/panel/instructor") &&
      !isInstructor &&
      !isAdmin
    ) {
      router.replace(getDefaultPanelPath(roles));
    }
  }, [pathname, isAdmin, isInstructor, roles, router]);

  const visibleLinks = PANEL_LINKS.filter((item) => {
    if (!item.allowedRoles) return true;
    return item.allowedRoles.some((r) => roles.includes(r));
  });

  return (
    <nav className="space-y-1.5">
      {visibleLinks.map((item) => {
        const Icon = item.icon;
        const active = pathname.startsWith(item.href);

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
            {user.roles.map((role) => (
              <Badge key={role} variant="secondary">
                {ROLE_LABELS[role] ?? role}
              </Badge>
            ))}
            <Badge variant="outline" className="gap-1">
              <Sparkles className="size-3 text-primary" />
              {user.freeDiscussionCredits} اعتبار
            </Badge>
          </div>
        </div>

        <Suspense fallback={null}>
          <PanelGuardAndNav roles={user.roles} />
        </Suspense>
      </aside>

      <section className="min-w-0 lg:col-span-9">{children}</section>
    </div>
  );
}
