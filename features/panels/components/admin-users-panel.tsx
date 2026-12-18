"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  GraduationCap,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getPrimaryRole, useAuth, type RoleName } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import {
  getAdminUsers,
  updateAdminUserRole,
  type AdminUserItem,
} from "../services/admin-users.service";

const ROLE_OPTIONS: { value: RoleName; label: string }[] = [
  { value: "student", label: "هنرجو" },
  { value: "instructor", label: "استاد" },
  { value: "admin", label: "ادمین" },
];

const ROLE_LABEL: Record<RoleName, string> = {
  student: "هنرجو",
  instructor: "استاد",
  admin: "ادمین",
};

const ROLE_BADGE_VARIANT: Record<
  RoleName,
  "default" | "secondary" | "outline"
> = {
  admin: "default",
  instructor: "secondary",
  student: "outline",
};

export function AdminUsersPanel() {
  const { user: currentUser, token } = useAuth();
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleName | "all">("all");
  const [draftRoles, setDraftRoles] = useState<Record<number, RoleName>>({});
  const [savingUserId, setSavingUserId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) return;

    getAdminUsers(token)
      .then((list) => {
        if (!active) return;
        setUsers(list);
        const initialDrafts: Record<number, RoleName> = {};
        for (const item of list) {
          initialDrafts[item.id] = getPrimaryRole(item.roles);
        }
        setDraftRoles(initialDrafts);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "خطا در دریافت لیست کاربران.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleRefresh() {
    if (!token) return;
    setLoading(true);
    setFeedback(null);
    try {
      const list = await getAdminUsers(token);
      setUsers(list);
      const initialDrafts: Record<number, RoleName> = {};
      for (const item of list) {
        initialDrafts[item.id] = getPrimaryRole(item.roles);
      }
      setDraftRoles(initialDrafts);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "خطا در دریافت لیست کاربران.",
      });
    } finally {
      setLoading(false);
    }
  }

  const counts = useMemo(() => {
    let student = 0;
    let instructor = 0;
    let admin = 0;
    for (const item of users) {
      const primary = getPrimaryRole(item.roles);
      if (primary === "admin") admin++;
      else if (primary === "instructor") instructor++;
      else student++;
    }
    return { total: users.length, student, instructor, admin };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((item) => {
      const primary = getPrimaryRole(item.roles);
      if (roleFilter !== "all" && primary !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        String(item.id) === q
      );
    });
  }, [users, search, roleFilter]);

  async function handleSaveRole(targetUser: AdminUserItem) {
    if (!token) return;
    const nextRole = draftRoles[targetUser.id];
    const currentRole = getPrimaryRole(targetUser.roles);
    if (!nextRole || nextRole === currentRole) return;

    setFeedback(null);
    setSavingUserId(targetUser.id);
    try {
      const updated = await updateAdminUserRole(targetUser.id, nextRole, token);
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u)),
      );
      setDraftRoles((prev) => ({
        ...prev,
        [updated.id]: getPrimaryRole(updated.roles),
      }));
      setFeedback({
        type: "success",
        message: `سطح دسترسی «${updated.fullName}» با موفقیت به «${ROLE_LABEL[nextRole]}» تغییر یافت.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "خطا در تغییر سطح دسترسی کاربر.",
      });
      setDraftRoles((prev) => ({
        ...prev,
        [targetUser.id]: currentRole,
      }));
    } finally {
      setSavingUserId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">مدیریت کاربران و دسترسی‌ها</h1>
          <p className="text-sm text-muted-foreground">
            مشاهده لیست کل کاربران و تغییر سطح دسترسی آن‌ها (هنرجو، استاد، ادمین)
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          disabled={loading || !token}
          onClick={() => void handleRefresh()}
          className="gap-1.5"
        >
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          بروزرسانی لیست
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">کل کاربران</p>
              <p className="mt-1 text-2xl font-extrabold text-primary">
                {counts.total}
              </p>
            </div>
            <Users className="size-7 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">هنرجوها</p>
              <p className="mt-1 text-2xl font-extrabold">{counts.student}</p>
            </div>
            <BookOpen className="size-7 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">اساتید</p>
              <p className="mt-1 text-2xl font-extrabold">
                {counts.instructor}
              </p>
            </div>
            <GraduationCap className="size-7 text-primary/70" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between pt-5">
            <div>
              <p className="text-xs text-muted-foreground">ادمین‌ها</p>
              <p className="mt-1 text-2xl font-extrabold">{counts.admin}</p>
            </div>
            <ShieldCheck className="size-7 text-primary/70" />
          </CardContent>
        </Card>
      </div>

      {feedback && (
        <div
          className={
            feedback.type === "error"
              ? "rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive"
              : "rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs font-medium text-foreground"
          }
        >
          {feedback.message}
        </div>
      )}

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserCog className="size-4 text-primary" />
              لیست کاربران ({filteredUsers.length})
            </CardTitle>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "همه" },
                  { id: "student", label: "هنرجو" },
                  { id: "instructor", label: "استاد" },
                  { id: "admin", label: "ادمین" },
                ] as const
              ).map((item) => (
                <Button
                  key={item.id}
                  size="xs"
                  variant={roleFilter === item.id ? "default" : "ghost"}
                  onClick={() => setRoleFilter(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام، شماره موبایل یا شناسه کاربر..."
              className="pr-9"
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {loading ? (
            <div className="space-y-2.5">
              <div className="h-18 animate-pulse rounded-xl bg-muted/50" />
              <div className="h-18 animate-pulse rounded-xl bg-muted/50" />
              <div className="h-18 animate-pulse rounded-xl bg-muted/50" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              کاربری با این مشخصات یافت نشد.
            </p>
          ) : (
            filteredUsers.map((item) => {
              const currentRole = getPrimaryRole(item.roles);
              const selectedRole = draftRoles[item.id] ?? currentRole;
              const isSelf = currentUser?.id === item.id;
              const isChanged = selectedRole !== currentRole;
              const isSaving = savingUserId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/25 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-foreground">
                        {item.fullName}
                      </p>
                      <Badge variant={ROLE_BADGE_VARIANT[currentRole]}>
                        {ROLE_LABEL[currentRole]}
                      </Badge>
                      {isSelf && (
                        <Badge variant="outline" className="text-[11px]">
                          حساب شما
                        </Badge>
                      )}
                      {item.isBanned && (
                        <Badge variant="destructive" className="text-[11px]">
                          مسدود
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-mono" dir="ltr">
                        {item.phone}
                      </span>
                      <span>شناسه: #{item.id}</span>
                      <span>
                        عضویت:{" "}
                        {new Date(item.createdAt).toLocaleDateString("fa-IR")}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <select
                      aria-label={`سطح دسترسی ${item.fullName}`}
                      disabled={isSelf || isSaving}
                      value={selectedRole}
                      onChange={(e) =>
                        setDraftRoles((prev) => ({
                          ...prev,
                          [item.id]: e.target.value as RoleName,
                        }))
                      }
                      className="h-9 rounded-lg border border-input bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <Button
                      size="sm"
                      disabled={isSelf || !isChanged || isSaving}
                      onClick={() => void handleSaveRole(item)}
                      className="gap-1.5"
                    >
                      <Check className="size-4" />
                      {isSaving ? "در حال ذخیره..." : "ذخیره دسترسی"}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
