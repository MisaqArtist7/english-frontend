"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Globe,
  MessageCircle,
  Sparkles,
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
import { LANGUAGE_LABELS } from "@/types/common";
import { submitPlacementTest } from "../services/placement.client";
import {
  PLACEMENT_SKILL_LABELS,
  type PlacementSkill,
  type PlacementTestDetail,
  type SubmitPlacementResponse,
} from "../types/placement.types";

function generateSubmissionKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function PlacementTestRunner({ test }: { test: PlacementTestDetail }) {
  const { token } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submissionKey, setSubmissionKey] = useState<string>(() =>
    generateSubmissionKey(),
  );
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitPlacementResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalQuestions = test.questions.length;
  const currentQuestion = test.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === totalQuestions && totalQuestions > 0;
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const skillSummary = useMemo(() => {
    const uniqueSkills = new Set<string>();
    for (const q of test.questions) {
      uniqueSkills.add(q.skill ?? "grammar");
    }
    return Array.from(uniqueSkills);
  }, [test.questions]);

  async function handleSubmit() {
    setError(null);

    if (!token) {
      setError(
        "برای محاسبه رسمی سطح و ثبت نتیجه در کارنامه، ابتدا وارد حساب کاربری خود شوید.",
      );
      return;
    }

    if (!allAnswered) {
      setError("لطفاً به همه سوالات پاسخ دهید تا تخمین دقیق‌تری محاسبه شود.");
      return;
    }

    const payload = test.questions.map((q) => ({
      questionId: q.id,
      selectedOptionIndex: answers[q.id] ?? 0,
    }));

    setSubmitting(true);
    try {
      const res = await submitPlacementTest(
        test.id,
        payload,
        token,
        submissionKey,
      );
      setResult(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در ثبت پاسخ‌های آزمون.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleRestart() {
    setResult(null);
    setAnswers({});
    setCurrentIndex(0);
    setError(null);
    setSubmissionKey(generateSubmissionKey());
  }

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/placement-tests" />}
        className="gap-1.5 text-muted-foreground"
      >
        <ArrowRight className="size-4" />
        بازگشت به بخش تعیین سطح
      </Button>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Globe className="size-3 text-primary" />
              {LANGUAGE_LABELS[test.language]}
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Sparkles className="size-3 text-primary" />
              تعیین سطح آنلاین سریع (تخمینی)
            </Badge>
            {test.durationMinutes && (
              <Badge variant="outline" className="gap-1">
                <Clock className="size-3" />
                {test.durationMinutes} دقیقه
              </Badge>
            )}
            <Badge variant="outline" className="gap-1">
              <ClipboardCheck className="size-3 text-primary" />
              {totalQuestions} سوال
            </Badge>
          </div>
          <CardTitle className="text-2xl font-extrabold">{test.title}</CardTitle>
          {test.description && (
            <p className="text-sm text-muted-foreground">{test.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
            <span>مهارت‌های ارزیابی‌شده در این آزمون:</span>
            {skillSummary.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-[11px]">
                {PLACEMENT_SKILL_LABELS[skill as PlacementSkill] ?? skill}
              </Badge>
            ))}
          </div>
        </CardHeader>
      </Card>

      {!token && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0 text-amber-600" />
            <span>
              برای ثبت پاسخ‌ها و دریافت سطح تخمینی خود، لازم است وارد حساب
              کاربری شوید.
            </span>
          </div>
          <Button size="xs" render={<Link href="/auth/login" />}>
            ورود / ثبت‌نام
          </Button>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {result ? (
        <Card className="border-primary/40 bg-primary/5">
          <CardHeader className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Award className="size-7" />
              </span>
              <div className="space-y-1">
                <Badge variant="secondary" className="text-[11px]">
                  {result.resultLabel ?? "سطح تخمینی زبان انگلیسی"} (Estimated
                  Level)
                </Badge>
                <CardTitle className="text-2xl font-extrabold">
                  سطح تخمینی شما:{" "}
                  <span className="font-mono text-primary">
                    {result.attempt.determinedLevel}
                  </span>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  امتیاز کل: {result.attempt.score} از {result.attempt.maxScore}{" "}
                  ({result.percentage}٪)
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/90 p-3.5 text-xs leading-6 text-muted-foreground">
              {result.disclaimer ??
                "این نتیجه صرفاً یک تخمین اولیه بر اساس مهارت‌های ارزیابی‌شده در آزمون آنلاین است و جایگزین ارزیابی کامل مکالمه توسط استاد نمی‌شود."}
            </div>

            {result.skillResults && result.skillResults.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-bold text-foreground">
                  تحلیل تفکیکی مهارت‌های ارزیابی‌شده:
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.skillResults.map((sr) => (
                    <div
                      key={sr.skill}
                      className="space-y-1.5 rounded-xl border border-border bg-card p-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">
                          {PLACEMENT_SKILL_LABELS[sr.skill as PlacementSkill] ??
                            sr.skill}
                        </span>
                        <Badge variant="outline" className="font-mono">
                          {sr.estimatedLevel} ({sr.percentage}٪)
                        </Badge>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${sr.percentage}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        امتیاز: {sr.score} از {sr.maxScore}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardHeader>

          <CardFooter className="flex flex-wrap gap-3">
            <Button size="sm" render={<Link href="/placement-tests#complete-placement" />} className="gap-1.5">
              <MessageCircle className="size-4" />
              درخواست تعیین سطح کامل با استاد (بله / ایتا)
            </Button>
            <Button size="sm" variant="secondary" render={<Link href="/courses" />}>
              مشاهده دوره‌های سطح {result.attempt.determinedLevel}
            </Button>
            <Button size="sm" variant="outline" onClick={handleRestart}>
              آزمون مجدد
            </Button>
          </CardFooter>
        </Card>
      ) : (
        currentQuestion && (
          <>
            {/* Progress & Question Navigator */}
            <Card>
              <CardContent className="space-y-3 pt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted-foreground">
                    پیشرفت آزمون: {answeredCount} از {totalQuestions} سوال (
                    {progressPercent}٪)
                  </span>
                  <span className="font-mono text-xs text-primary">
                    سوال {currentIndex + 1} / {totalQuestions}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {test.questions.map((q, idx) => {
                    const isAnswered = answers[q.id] !== undefined;
                    const isCurrent = idx === currentIndex;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className={`flex size-8 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-all ${
                          isCurrent
                            ? "border-primary bg-primary text-primary-foreground"
                            : isAnswered
                              ? "border-primary/40 bg-primary/15 text-primary"
                              : "border-border bg-background text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Current Question Card */}
            <Card>
              <CardHeader className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-xs">
                    {PLACEMENT_SKILL_LABELS[
                      (currentQuestion.skill ?? "grammar") as PlacementSkill
                    ] ?? "گرامر"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {currentQuestion.points} امتیاز
                  </span>
                </div>

                {currentQuestion.passage && (
                  <div
                    dir="ltr"
                    className="rounded-xl border border-border bg-muted/40 p-4 text-left text-sm leading-7 text-foreground"
                  >
                    {currentQuestion.passage}
                  </div>
                )}

                {currentQuestion.audioUrl && (
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <audio
                      controls
                      src={currentQuestion.audioUrl}
                      className="w-full"
                    />
                  </div>
                )}

                <CardTitle
                  dir="ltr"
                  className="text-left text-base font-semibold leading-7"
                >
                  {currentIndex + 1}. {currentQuestion.questionText}
                </CardTitle>
              </CardHeader>

              <CardContent className="grid gap-2.5 sm:grid-cols-2">
                {currentQuestion.options.map((opt, optIdx) => {
                  const selected = answers[currentQuestion.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      dir="ltr"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: optIdx,
                        }))
                      }
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                        selected
                          ? "border-primary bg-primary/10 font-semibold text-primary"
                          : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/50"
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <CheckCircle2 className="size-4 shrink-0" />}
                    </button>
                  );
                })}
              </CardContent>

              <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    className="gap-1"
                  >
                    <ArrowRight className="size-4" />
                    سوال قبلی
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={currentIndex === totalQuestions - 1}
                    onClick={() =>
                      setCurrentIndex((i) =>
                        Math.min(totalQuestions - 1, i + 1),
                      )
                    }
                    className="gap-1"
                  >
                    سوال بعدی
                    <ArrowLeft className="size-4" />
                  </Button>
                </div>

                <Button
                  type="button"
                  disabled={!allAnswered || submitting || !token}
                  onClick={handleSubmit}
                >
                  {submitting
                    ? "در حال محاسبه سطح تخمینی..."
                    : "ثبت نهایی و مشاهده سطح تخمینی"}
                </Button>
              </CardFooter>
            </Card>
          </>
        )
      )}
    </div>
  );
}
