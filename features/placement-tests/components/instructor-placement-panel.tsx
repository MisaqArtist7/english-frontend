"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  ExternalLink,
  MessageCircle,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import type { CefrLevel } from "@/types/common";
import {
  getAssignedPlacementRequests,
  submitPlacementReview,
  updatePlacementRequestStatus,
} from "../services/placement.client";
import {
  PLACEMENT_PLATFORM_LABELS,
  PLACEMENT_STATUS_LABELS,
  type PlacementRequestItem,
  type PlacementRequestStatus,
} from "../types/placement.types";

const CEFR_OPTIONS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const INSTRUCTOR_STATUS_OPTIONS: PlacementRequestStatus[] = [
  "waiting_for_student",
  "in_progress",
  "waiting_for_instructor",
  "rejected",
];

export function InstructorPlacementPanel() {
  const { token } = useAuth();
  const [requests, setRequests] = useState<PlacementRequestItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeReviewId, setActiveReviewId] = useState<number | null>(null);

  // Review form state
  const [overallLevel, setOverallLevel] = useState<CefrLevel>("B1");
  const [speakingLevel, setSpeakingLevel] = useState<CefrLevel>("B1");
  const [listeningLevel, setListeningLevel] = useState<CefrLevel>("B1");
  const [grammarLevel, setGrammarLevel] = useState<CefrLevel>("B1");
  const [vocabularyLevel, setVocabularyLevel] = useState<CefrLevel>("B1");
  const [readingLevel, setReadingLevel] = useState<CefrLevel>("B1");
  const [strengths, setStrengths] = useState("");
  const [weaknesses, setWeaknesses] = useState("");
  const [recommendations, setRecommendations] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadRequests() {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getAssignedPlacementRequests(token);
      setRequests(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "خطا در دریافت درخواست‌های تعیین سطح تخصیص‌یافته.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    if (!token) return;
    getAssignedPlacementRequests(token)
      .then((data) => {
        if (active) setRequests(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiError
              ? err.message
              : "خطا در دریافت درخواست‌های تعیین سطح تخصیص‌یافته.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleStatusChange(
    requestId: number,
    status: PlacementRequestStatus,
  ) {
    if (!token) return;
    setFeedback(null);
    setError(null);
    try {
      const updated = await updatePlacementRequestStatus(
        requestId,
        { status },
        token,
      );
      setRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, ...updated } : r)),
      );
      setFeedback(`وضعیت درخواست #${requestId} به‌روزرسانی شد.`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در تغییر وضعیت درخواست.",
      );
    }
  }

  async function handleSubmitReview(requestId: number) {
    if (!token) return;
    setFeedback(null);
    setError(null);
    setSubmitting(true);
    try {
      const res = await submitPlacementReview(
        requestId,
        {
          overallCefrLevel: overallLevel,
          speakingLevel,
          listeningLevel,
          grammarLevel,
          vocabularyLevel,
          readingLevel,
          strengths: strengths.trim() || undefined,
          weaknesses: weaknesses.trim() || undefined,
          recommendations: recommendations.trim() || undefined,
          privateNotes: privateNotes.trim() || undefined,
        },
        token,
      );
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId ? { ...r, ...res.request } : r,
        ),
      );
      setActiveReviewId(null);
      setStrengths("");
      setWeaknesses("");
      setRecommendations("");
      setPrivateNotes("");
      setFeedback(
        `ارزیابی نهایی درخواست #${requestId} با سطح ${overallLevel} ثبت شد و در پنل زبان‌آموز نمایش داده می‌شود.`,
      );
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در ثبت نتیجه ارزیابی.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base">
            درخواست‌های تعیین سطح تخصیص‌یافته به شما
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            پس از دریافت ویس زبان‌آموز در بله یا ایتا، وضعیت را به‌روزرسانی و
            سطح نهایی CEFR را ثبت کنید.
          </p>
        </div>
        <Button
          size="xs"
          variant="outline"
          onClick={() => void loadRequests()}
          className="gap-1"
        >
          <RefreshCw className="size-3.5" />
          بروزرسانی
        </Button>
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
            در حال بارگذاری درخواست‌ها...
          </p>
        ) : requests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            در حال حاضر درخواست تعیین سطحی به شما تخصیص داده نشده است.
          </div>
        ) : (
          requests.map((req) => {
            const isClosed =
              req.status === "completed" ||
              req.status === "rejected" ||
              req.status === "cancelled";
            const latestOnline = req.student?.placementAttempts?.[0];

            return (
              <div
                key={req.id}
                className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold">
                        #{req.id}
                      </span>
                      <span className="text-sm font-bold">
                        {req.student?.fullName ?? `دانشجو #${req.studentId}`}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-xs text-muted-foreground"
                      >
                        {req.student?.phone}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="gap-1 text-[11px]">
                        <MessageCircle className="size-3" />
                        {PLACEMENT_PLATFORM_LABELS[req.preferredPlatform]}
                      </Badge>
                      {req.studentContactHandle && (
                        <span dir="ltr" className="font-mono">
                          {req.studentContactHandle}
                        </span>
                      )}
                    </div>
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

                {req.studentNote && (
                  <p className="rounded-lg bg-card px-3 py-2 text-xs text-muted-foreground">
                    یادداشت زبان‌آموز: {req.studentNote}
                  </p>
                )}

                {latestOnline && (
                  <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs">
                    <span className="font-semibold">
                      آخرین آزمون آنلاین تخمینی زبان‌آموز:
                    </span>{" "}
                    <Badge variant="outline" className="font-mono">
                      {latestOnline.determinedLevel} ({latestOnline.score}/
                      {latestOnline.maxScore})
                    </Badge>
                  </div>
                )}

                {req.communicationLink && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="xs"
                      variant="outline"
                      className="gap-1"
                      render={
                        <a
                          href={req.communicationLink}
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                    >
                      <ExternalLink className="size-3" />
                      باز کردن لینک{" "}
                      {req.preferredPlatform === "bale" ? "بله" : "ایتا"}
                    </Button>
                  </div>
                )}

                {!isClosed && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {INSTRUCTOR_STATUS_OPTIONS.map((st) => (
                      <Button
                        key={st}
                        size="xs"
                        variant={req.status === st ? "default" : "outline"}
                        onClick={() => handleStatusChange(req.id, st)}
                      >
                        {PLACEMENT_STATUS_LABELS[st]}
                      </Button>
                    ))}
                    <Button
                      size="xs"
                      onClick={() =>
                        setActiveReviewId(
                          activeReviewId === req.id ? null : req.id,
                        )
                      }
                    >
                      {activeReviewId === req.id
                        ? "بستن فرم ارزیابی"
                        : "ثبت ارزیابی نهایی و سطح CEFR"}
                    </Button>
                  </div>
                )}

                {activeReviewId === req.id && !isClosed && (
                  <div className="space-y-3 rounded-xl border border-primary/30 bg-card p-4">
                    <p className="text-xs font-bold text-primary">
                      ثبت ارزیابی نهایی مهارت‌ها و تایید سطح CEFR
                    </p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {(
                        [
                          {
                            label: "سطح نهایی (Overall)",
                            value: overallLevel,
                            set: setOverallLevel,
                          },
                          {
                            label: "مکالمه (Speaking)",
                            value: speakingLevel,
                            set: setSpeakingLevel,
                          },
                          {
                            label: "شنیداری (Listening)",
                            value: listeningLevel,
                            set: setListeningLevel,
                          },
                          {
                            label: "گرامر (Grammar)",
                            value: grammarLevel,
                            set: setGrammarLevel,
                          },
                          {
                            label: "واژگان (Vocabulary)",
                            value: vocabularyLevel,
                            set: setVocabularyLevel,
                          },
                          {
                            label: "درک مطلب (Reading)",
                            value: readingLevel,
                            set: setReadingLevel,
                          },
                        ] as const
                      ).map((field) => (
                        <div key={field.label} className="space-y-1">
                          <label className="text-[11px] text-muted-foreground">
                            {field.label}
                          </label>
                          <select
                            value={field.value}
                            onChange={(e) =>
                              field.set(e.target.value as CefrLevel)
                            }
                            className="h-8 w-full rounded-lg border border-input bg-background px-2 text-xs font-mono"
                          >
                            {CEFR_OPTIONS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Input
                        placeholder="نقاط قوت زبان‌آموز..."
                        value={strengths}
                        onChange={(e) => setStrengths(e.target.value)}
                      />
                      <Input
                        placeholder="نقاط نیازمند تقویت..."
                        value={weaknesses}
                        onChange={(e) => setWeaknesses(e.target.value)}
                      />
                    </div>
                    <Input
                      placeholder="پیشنهاد مسیر و دوره مناسب برای زبان‌آموز..."
                      value={recommendations}
                      onChange={(e) => setRecommendations(e.target.value)}
                    />
                    <Input
                      placeholder="یادداشت داخلی استاد (فقط قابل مشاهده برای ادمین/استاد)..."
                      value={privateNotes}
                      onChange={(e) => setPrivateNotes(e.target.value)}
                    />

                    <Button
                      size="sm"
                      disabled={submitting}
                      onClick={() => handleSubmitReview(req.id)}
                    >
                      {submitting
                        ? "در حال ثبت..."
                        : `تایید نهایی سطح ${overallLevel} و تکمیل درخواست`}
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
