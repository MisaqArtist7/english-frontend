"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  ExternalLink,
  MessageCircle,
  Mic,
  Send,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import type { Language } from "@/types/common";
import {
  cancelPlacementRequest,
  createPlacementRequest,
  getMyPlacementRequests,
} from "../services/placement.client";
import {
  PLACEMENT_PLATFORM_LABELS,
  PLACEMENT_STATUS_LABELS,
  type PlacementPlatform,
  type PlacementRequestItem,
} from "../types/placement.types";

export function CompletePlacementRequestCard() {
  const { token } = useAuth();
  const [requests, setRequests] = useState<PlacementRequestItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [language, setLanguage] = useState<Language>("english");
  const [platform, setPlatform] = useState<PlacementPlatform>("bale");
  const [contactHandle, setContactHandle] = useState("");
  const [studentNote, setStudentNote] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!token) return;
    getMyPlacementRequests(token)
      .then((data) => {
        if (active) setRequests(data);
      })
      .catch(() => {
        // Handled silently on initial load if unauthenticated
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setError(null);

    if (!token) {
      setError("برای ثبت درخواست تعیین سطح کامل ابتدا وارد حساب کاربری شوید.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createPlacementRequest(token, {
        language,
        preferredPlatform: platform,
        studentContactHandle: contactHandle.trim() || undefined,
        studentNote: studentNote.trim() || undefined,
      });
      setRequests((prev) => [created, ...prev]);
      setContactHandle("");
      setStudentNote("");
      setFeedback(
        "درخواست تعیین سطح کامل شما با موفقیت ثبت شد. دستورالعمل ارتباط در پیام‌رسان زیر نمایش داده شده است.",
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "خطا در ثبت درخواست تعیین سطح کامل.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id: number) {
    if (!token) return;
    setError(null);
    setFeedback(null);
    try {
      const updated = await cancelPlacementRequest(id, token);
      setRequests((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setFeedback("درخواست تعیین سطح لغو شد.");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در لغو درخواست تعیین سطح.",
      );
    }
  }

  return (
    <div id="complete-placement" className="space-y-6">
      <Card className="border-primary/30 bg-card">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="gap-1">
              <BadgeCheck className="size-3.5" />
              ارزیابی تاییدشده توسط استاد
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Mic className="size-3" />
              ارزیابی Speaking با ویس در بله یا ایتا
            </Badge>
          </div>
          <CardTitle className="text-xl font-extrabold">
            درخواست تعیین سطح کامل با استاد
          </CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            در این مسیر، یک استاد متخصص از طریق پیام‌رسان{" "}
            <strong className="text-foreground">بله</strong> یا{" "}
            <strong className="text-foreground">ایتا</strong> سوالات مکالمه را
            برای شما ارسال می‌کند، شما با پیام صوتی پاسخ می‌دهید و سطح نهایی
            تاییدشده شما به همراه تحلیل مهارت‌ها در داشبورد وکالین ثبت می‌شود.
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          {!token ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm">
              <span>
                برای ثبت درخواست تعیین سطح کامل با استاد، وارد حساب کاربری خود
                شوید.
              </span>
              <Button size="sm" render={<Link href="/auth/login" />}>
                ورود به حساب کاربری
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    زبان مورد نظر
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="english">زبان انگلیسی (English)</option>
                    <option value="german">زبان آلمانی (German)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    پیام‌رسان ترجیحی برای ارسال ویس
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["bale", "eitaa"] as const).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setPlatform(item)}
                        className={`flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-all ${
                          platform === item
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-input bg-background text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        <MessageCircle className="size-3.5" />
                        {item === "bale" ? "بله (Bale)" : "ایتا (Eitaa)"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    آیدی یا نام کاربری شما در {platform === "bale" ? "بله" : "ایتا"}{" "}
                    (اختیاری)
                  </label>
                  <Input
                    dir="ltr"
                    placeholder="@username"
                    value={contactHandle}
                    onChange={(e) => setContactHandle(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    هدف یادگیری یا زمان پاسخ‌گویی (اختیاری)
                  </label>
                  <Input
                    placeholder="مثلاً: آمادگی آیلتس، عصرها ساعت ۱۸ تا ۲۱"
                    value={studentNote}
                    onChange={(e) => setStudentNote(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" disabled={submitting} className="gap-1.5">
                <Send className="size-4" />
                {submitting
                  ? "در حال ثبت درخواست..."
                  : "ثبت درخواست تعیین سطح کامل"}
              </Button>
            </form>
          )}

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

          {token && requests.length > 0 && (
            <div className="space-y-3 border-t border-border pt-4">
              <h3 className="text-sm font-bold">
                درخواست‌های تعیین سطح کامل شما
              </h3>
              {requests.map((req) => {
                const latestReview = req.reviews?.[0];
                const canCancel =
                  req.status === "pending" ||
                  req.status === "assigned" ||
                  req.status === "waiting_for_student";

                return (
                  <div
                    key={req.id}
                    className="space-y-3 rounded-xl border border-border bg-muted/30 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold">
                          درخواست #{req.id}
                        </span>
                        <Badge variant="outline">
                          {PLACEMENT_PLATFORM_LABELS[req.preferredPlatform]}
                        </Badge>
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
                      </div>

                      {req.finalCefrLevel && (
                        <Badge className="gap-1 font-mono text-sm">
                          <BadgeCheck className="size-3.5" />
                          سطح تاییدشده: {req.finalCefrLevel}
                        </Badge>
                      )}
                    </div>

                    {req.assignedInstructor?.user && (
                      <p className="text-xs text-muted-foreground">
                        استاد ارزیاب:{" "}
                        <span className="font-semibold text-foreground">
                          {req.assignedInstructor.user.fullName}
                        </span>
                      </p>
                    )}

                    {req.communicationInstructions &&
                      req.status !== "completed" &&
                      req.status !== "cancelled" &&
                      req.status !== "rejected" && (
                        <div className="space-y-2 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs leading-6">
                          <p>{req.communicationInstructions}</p>
                          {req.communicationLink && (
                            <Button
                              size="xs"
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
                              ورود به گفت‌وگو در{" "}
                              {req.preferredPlatform === "bale" ? "بله" : "ایتا"}
                            </Button>
                          )}
                        </div>
                      )}

                    {latestReview && (
                      <div className="space-y-2 rounded-lg border border-border bg-card p-3 text-xs">
                        <p className="font-bold text-primary">
                          ارزیابی نهایی استاد
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {latestReview.speakingLevel && (
                            <Badge variant="secondary">
                              Speaking: {latestReview.speakingLevel}
                            </Badge>
                          )}
                          {latestReview.listeningLevel && (
                            <Badge variant="secondary">
                              Listening: {latestReview.listeningLevel}
                            </Badge>
                          )}
                          {latestReview.grammarLevel && (
                            <Badge variant="secondary">
                              Grammar: {latestReview.grammarLevel}
                            </Badge>
                          )}
                          {latestReview.vocabularyLevel && (
                            <Badge variant="secondary">
                              Vocabulary: {latestReview.vocabularyLevel}
                            </Badge>
                          )}
                          {latestReview.readingLevel && (
                            <Badge variant="secondary">
                              Reading: {latestReview.readingLevel}
                            </Badge>
                          )}
                        </div>
                        {latestReview.strengths && (
                          <p>
                            <strong>نقاط قوت:</strong> {latestReview.strengths}
                          </p>
                        )}
                        {latestReview.weaknesses && (
                          <p>
                            <strong>نقاط قابل بهبود:</strong>{" "}
                            {latestReview.weaknesses}
                          </p>
                        )}
                        {latestReview.recommendations && (
                          <p>
                            <strong>پیشنهاد مسیر یادگیری:</strong>{" "}
                            {latestReview.recommendations}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>
                        ثبت شده در{" "}
                        {new Date(req.createdAt).toLocaleDateString("fa-IR")}
                      </span>
                      {canCancel && (
                        <Button
                          size="xs"
                          variant="ghost"
                          className="gap-1 text-destructive hover:text-destructive"
                          onClick={() => handleCancel(req.id)}
                        >
                          <XCircle className="size-3.5" />
                          لغو درخواست
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
