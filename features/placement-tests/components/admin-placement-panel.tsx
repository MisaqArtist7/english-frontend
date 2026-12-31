"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, RefreshCw, UserCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import { ApiError, apiRequest } from "@/lib/api-client";
import {
  assignPlacementInstructor,
  getAdminPlacementRequests,
} from "../services/placement.client";
import {
  PLACEMENT_PLATFORM_LABELS,
  PLACEMENT_STATUS_LABELS,
  type PlacementRequestItem,
  type PlacementRequestStatus,
} from "../types/placement.types";

interface VerifiedInstructorOption {
  id: number;
  headline: string;
  user?: {
    fullName: string;
  };
}

const FILTER_STATUSES: { value: PlacementRequestStatus | ""; label: string }[] =
  [
    { value: "", label: "همه وضعیت‌ها" },
    { value: "pending", label: "در انتظار تخصیص" },
    { value: "assigned", label: "تخصیص‌یافته" },
    { value: "waiting_for_student", label: "منتظر زبان‌آموز" },
    { value: "in_progress", label: "در حال ارزیابی" },
    { value: "waiting_for_instructor", label: "منتظر استاد" },
    { value: "completed", label: "تکمیل‌شده" },
    { value: "rejected", label: "رد شده" },
    { value: "cancelled", label: "لغو شده" },
  ];

export function AdminPlacementPanel() {
  const { token } = useAuth();
  const [requests, setRequests] = useState<PlacementRequestItem[]>([]);
  const [instructors, setInstructors] = useState<VerifiedInstructorOption[]>(
    [],
  );
  const [statusFilter, setStatusFilter] = useState<PlacementRequestStatus | "">(
    "",
  );
  const [selectedInstructors, setSelectedInstructors] = useState<
    Record<number, string>
  >({});
  const [customLinks, setCustomLinks] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadData(filter: PlacementRequestStatus | "" = statusFilter) {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [reqData, instData] = await Promise.all([
        getAdminPlacementRequests(token, filter || undefined),
        apiRequest<VerifiedInstructorOption[]>("/instructors"),
      ]);
      setRequests(reqData);
      setInstructors(instData);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "خطا در بارگذاری درخواست‌های تعیین سطح.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    if (!token) return;
    Promise.all([
      getAdminPlacementRequests(token, statusFilter || undefined),
      apiRequest<VerifiedInstructorOption[]>("/instructors"),
    ])
      .then(([reqData, instData]) => {
        if (!active) return;
        setRequests(reqData);
        setInstructors(instData);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "خطا در بارگذاری درخواست‌های تعیین سطح.",
        );
      });
    return () => {
      active = false;
    };
  }, [token, statusFilter]);

  async function handleAssign(requestId: number) {
    if (!token) return;
    const instructorId = Number(selectedInstructors[requestId]);
    if (!instructorId) {
      setError("لطفاً ابتدا یک استاد تاییدشده انتخاب کنید.");
      return;
    }

    setFeedback(null);
    setError(null);
    try {
      await assignPlacementInstructor(
        requestId,
        {
          instructorId,
          communicationLink: customLinks[requestId]?.trim() || undefined,
        },
        token,
      );
      setFeedback(`استاد ارزیاب با موفقیت به درخواست #${requestId} تخصیص یافت.`);
      await loadData(statusFilter);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در تخصیص استاد به درخواست.",
      );
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base">
            مدیریت درخواست‌های تعیین سطح کامل (بله و ایتا)
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            تخصیص یا تغییر استاد ارزیاب، پیگیری وضعیت‌ها و مشاهده نتایج نهایی
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as PlacementRequestStatus | "")
            }
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs"
          >
            {FILTER_STATUSES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
          <Button
            size="xs"
            variant="outline"
            onClick={() => void loadData(statusFilter)}
            className="gap-1"
          >
            <RefreshCw className="size-3.5" />
            بروزرسانی
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {feedback && (
          <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs font-medium">
            {feedback}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-6 text-center text-xs text-muted-foreground">
            در حال بارگذاری...
          </p>
        ) : requests.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            درخواست تعیین سطحی با این فیلتر یافت نشد.
          </p>
        ) : (
          requests.map((req) => {
            const isClosed =
              req.status === "completed" ||
              req.status === "rejected" ||
              req.status === "cancelled";

            return (
              <div
                key={req.id}
                className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold">
                      درخواست #{req.id} —{" "}
                      {req.student?.fullName ?? `کاربر #${req.studentId}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <span dir="ltr" className="font-mono">
                        {req.student?.phone}
                      </span>{" "}
                      • {PLACEMENT_PLATFORM_LABELS[req.preferredPlatform]} •{" "}
                      {new Date(req.createdAt).toLocaleDateString("fa-IR")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        req.status === "completed"
                          ? "default"
                          : req.status === "rejected" ||
                              req.status === "cancelled"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {PLACEMENT_STATUS_LABELS[req.status]}
                    </Badge>
                    {req.finalCefrLevel && (
                      <Badge className="gap-1 font-mono">
                        <BadgeCheck className="size-3" />
                        {req.finalCefrLevel}
                      </Badge>
                    )}
                  </div>
                </div>

                {req.assignedInstructor?.user && (
                  <p className="text-xs text-muted-foreground">
                    استاد فعلی:{" "}
                    <span className="font-semibold text-foreground">
                      {req.assignedInstructor.user.fullName}
                    </span>
                  </p>
                )}

                {!isClosed && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                      value={
                        selectedInstructors[req.id] ??
                        (req.assignedInstructorId
                          ? String(req.assignedInstructorId)
                          : "")
                      }
                      onChange={(e) =>
                        setSelectedInstructors((prev) => ({
                          ...prev,
                          [req.id]: e.target.value,
                        }))
                      }
                      className="h-9 rounded-lg border border-input bg-background px-3 text-xs sm:w-56"
                    >
                      <option value="">انتخاب استاد ارزیاب...</option>
                      {instructors.map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.user?.fullName ?? `استاد #${inst.id}`} —{" "}
                          {inst.headline}
                        </option>
                      ))}
                    </select>

                    <Input
                      dir="ltr"
                      placeholder="لینک اختصاصی بله/ایتا (اختیاری)"
                      value={customLinks[req.id] ?? ""}
                      onChange={(e) =>
                        setCustomLinks((prev) => ({
                          ...prev,
                          [req.id]: e.target.value,
                        }))
                      }
                      className="font-mono text-xs"
                    />

                    <Button
                      size="sm"
                      className="gap-1 shrink-0"
                      onClick={() => handleAssign(req.id)}
                    >
                      <UserCheck className="size-4" />
                      {req.assignedInstructorId
                        ? "تغییر استاد"
                        : "تخصیص استاد"}
                    </Button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
