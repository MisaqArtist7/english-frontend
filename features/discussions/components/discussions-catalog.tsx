"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  ExternalLink,
  Globe,
  HelpCircle,
  MessageSquare,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import {
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import {
  bookDiscussion,
  cancelDiscussionBooking,
} from "../services/discussion.client";
import type { DiscussionSessionItem } from "../types/discussion.types";

export function DiscussionsCatalog({
  initialSessions,
  isMock,
}: {
  initialSessions: DiscussionSessionItem[];
  isMock: boolean;
}) {
  const { token, user } = useAuth();
  const [sessions, setSessions] = useState(initialSessions);
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return sessions.filter((s) => {
      if (language !== "all" && s.language !== language) return false;
      if (level !== "all" && s.level !== level) return false;
      return true;
    });
  }, [sessions, language, level]);

  async function handleBook(session: DiscussionSessionItem) {
    setFeedback(null);
    if (!token) {
      setFeedback("برای رزرو جلسه مکالمه آزاد ابتدا وارد حساب کاربری شوید.");
      return;
    }
    setBusyId(session.id);
    try {
      const res = await bookDiscussion(session.id, token);
      setSessions((prev) =>
        prev.map((item) =>
          item.id === session.id
            ? {
                ...item,
                isBooked: true,
                meetingUrl: res.meetingUrl,
                bookedCount: item.bookedCount + 1,
                remainingCapacity: Math.max(0, item.remainingCapacity - 1),
              }
            : item,
        ),
      );
      setFeedback(
        `صندلی شما با موفقیت رزرو شد. اعتبار باقی‌مانده: ${res.remainingCredits}`,
      );
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در رزرو جلسه مکالمه آزاد.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(session: DiscussionSessionItem) {
    setFeedback(null);
    if (!token) return;
    setBusyId(session.id);
    try {
      const res = await cancelDiscussionBooking(session.id, token);
      setSessions((prev) =>
        prev.map((item) =>
          item.id === session.id
            ? {
                ...item,
                isBooked: false,
                meetingUrl: null,
                bookedCount: Math.max(0, item.bookedCount - 1),
                remainingCapacity: item.remainingCapacity + 1,
              }
            : item,
        ),
      );
      setFeedback(
        `رزرو لغو شد${res.creditRefunded ? " و ۱ اعتبار به حساب شما برگشت داده شد" : ""}.`,
      );
    } catch (err) {
      setFeedback(
        err instanceof ApiError ? err.message : "خطا در لغو رزرو جلسه.",
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <MessageSquare className="size-3.5" />
              جلسات مکالمه آزاد (Free Discussion)
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              تقویم جلسات Free Discussion
            </h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              با اعتبار رایگان خود صندلی رزرو کنید، موضوعات جلسه را از قبل مرور
              کنید و لینک جلسه را بلافاصله دریافت نمایید.
            </p>
          </div>

          {user && (
            <Badge variant="secondary" className="w-fit px-3 py-1.5 text-xs">
              اعتبار فعلی شما: {user.freeDiscussionCredits} جلسه
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              زبان:
            </span>
            {(["all", "english", "german"] as const).map((lang) => (
              <Button
                key={lang}
                size="xs"
                variant={language === lang ? "default" : "outline"}
                onClick={() => setLanguage(lang)}
              >
                {lang === "all" ? "همه" : LANGUAGE_LABELS[lang]}
              </Button>
            ))}
          </div>

          <div className="h-4 w-px bg-border max-sm:hidden" />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              سطح:
            </span>
            <Button
              size="xs"
              variant={level === "all" ? "default" : "outline"}
              onClick={() => setLevel("all")}
            >
              همه
            </Button>
            {CEFR_LEVELS.map((lvl) => (
              <Button
                key={lvl}
                size="xs"
                variant={level === lvl ? "default" : "outline"}
                onClick={() => setLevel(lvl)}
                className="font-mono"
              >
                {lvl}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-xs font-medium text-foreground">
          {feedback}
        </div>
      )}

      {isMock && (
        <div className="rounded-xl border border-primary/20 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه مطابق با{" "}
          <span className="font-mono">GET /api/v1/discussions</span> نمایش داده
          می‌شوند.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((session) => (
          <Card
            key={session.id}
            className="flex h-full flex-col justify-between border-border/80 transition-all hover:border-primary/40 hover:shadow-md"
          >
            <div>
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <Badge variant="secondary" className="gap-1">
                      <Globe className="size-3 text-primary" />
                      {LANGUAGE_LABELS[session.language]}
                    </Badge>
                    <Badge variant="outline" className="font-mono">
                      {session.level}
                    </Badge>
                  </div>
                  <Badge
                    variant={
                      session.remainingCapacity > 0 ? "outline" : "destructive"
                    }
                    className="gap-1"
                  >
                    <Users className="size-3" />
                    {session.remainingCapacity} صندلی خالی
                  </Badge>
                </div>

                <CardTitle dir="ltr" className="text-left text-base font-bold">
                  {session.topic}
                </CardTitle>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="size-3.5 text-primary" />
                    {new Date(session.startAt).toLocaleDateString("fa-IR")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5 text-primary" />
                    {session.durationMinutes} دقیقه
                  </span>
                  <span>مدرس: {session.instructor.user.fullName}</span>
                </div>
              </CardHeader>

              <CardContent className="space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <HelpCircle className="size-3.5 text-primary" />
                  سوالات محوری جلسه:
                </p>
                <ul
                  dir="ltr"
                  className="space-y-1.5 rounded-xl bg-muted/50 p-3 text-left text-xs text-muted-foreground"
                >
                  {session.questions.map((q, idx) => (
                    <li key={idx}>• {q}</li>
                  ))}
                </ul>
              </CardContent>
            </div>

            <CardFooter className="flex-col gap-2 bg-muted/30">
              {session.isBooked ? (
                <div className="flex w-full items-center gap-2">
                  {session.meetingUrl && (
                    <Button
                      size="sm"
                      className="flex-1 gap-1.5"
                      render={
                        <a
                          href={session.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                    >
                      <ExternalLink className="size-3.5" />
                      ورود به جلسه
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busyId === session.id}
                    onClick={() => handleCancel(session)}
                  >
                    لغو رزرو
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  className="w-full"
                  disabled={
                    busyId === session.id || session.remainingCapacity === 0
                  }
                  onClick={() => handleBook(session)}
                >
                  {busyId === session.id
                    ? "در حال رزرو..."
                    : session.remainingCapacity === 0
                      ? "تکمیل ظرفیت"
                      : "رزرو صندلی با ۱ اعتبار"}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
