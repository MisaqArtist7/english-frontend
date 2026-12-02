"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Globe,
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
import type {
  PlacementTestDetail,
  SubmitPlacementResponse,
} from "../types/placement.types";

export function PlacementTestRunner({ test }: { test: PlacementTestDetail }) {
  const { token } = useAuth();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitPlacementResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === test.questions.length;

  async function handleSubmit() {
    setError(null);
    const payload = test.questions.map((q) => ({
      questionId: q.id,
      selectedOptionIndex: answers[q.id] ?? 0,
    }));

    if (!token) {
      // Demo client preview when user isn't logged in yet
      const score = Math.max(1, Math.round(test.questions.length * 0.75));
      setResult({
        attempt: {
          id: 0,
          testId: test.id,
          score,
          maxScore: test.questions.length,
          determinedLevel: "B1",
          completedAt: new Date().toISOString(),
        },
        percentage: Math.round((score / test.questions.length) * 100),
      });
      setError(
        "نتیجه آزمایشی نمایش داده شد؛ برای ثبت رسمی در کارنامه، وارد حساب کاربری شوید.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPlacementTest(test.id, payload, token);
      setResult(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در ثبت پاسخ‌های آزمون.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/placement-tests" />}
        className="gap-1.5 text-muted-foreground"
      >
        <ArrowRight className="size-4" />
        بازگشت به لیست آزمون‌ها
      </Button>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Globe className="size-3 text-primary" />
              {LANGUAGE_LABELS[test.language]}
            </Badge>
            {test.durationMinutes && (
              <Badge variant="outline" className="gap-1">
                <Clock className="size-3" />
                {test.durationMinutes} دقیقه
              </Badge>
            )}
            <Badge variant="outline" className="gap-1">
              <ClipboardCheck className="size-3 text-primary" />
              {test.questions.length} سوال
            </Badge>
          </div>
          <CardTitle className="text-2xl font-extrabold">{test.title}</CardTitle>
          {test.description && (
            <p className="text-sm text-muted-foreground">{test.description}</p>
          )}
        </CardHeader>
      </Card>

      {result && (
        <Card className="border-primary/40 bg-primary/5">
          <CardHeader className="flex flex-row items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <Award className="size-7" />
            </span>
            <div className="space-y-1">
              <CardTitle className="text-xl font-extrabold">
                سطح پیشنهادی شما:{" "}
                <span className="font-mono text-primary">
                  {result.attempt.determinedLevel}
                </span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                امتیاز: {result.attempt.score} از {result.attempt.maxScore} (
                {result.percentage}٪)
              </p>
            </div>
          </CardHeader>
          <CardFooter className="gap-3">
            <Button size="sm" render={<Link href="/courses" />}>
              مشاهده دوره‌های سطح {result.attempt.determinedLevel}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setResult(null);
                setAnswers({});
              }}
            >
              تکرار آزمون
            </Button>
          </CardFooter>
        </Card>
      )}

      {error && (
        <div className="rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-xs text-foreground">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {test.questions.map((q, index) => (
          <Card key={q.id}>
            <CardHeader>
              <CardTitle
                dir="ltr"
                className="text-left text-base font-semibold leading-7"
              >
                {index + 1}. {q.questionText}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2.5 sm:grid-cols-2">
              {q.options.map((opt, optIdx) => {
                const selected = answers[q.id] === optIdx;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    dir="ltr"
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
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
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
        <span className="text-xs text-muted-foreground">
          پاسخ داده‌شده: {answeredCount} از {test.questions.length} سوال
        </span>
        <Button
          disabled={!allAnswered || submitting}
          onClick={handleSubmit}
        >
          {submitting ? "در حال محاسبه سطح..." : "ثبت نهایی و دریافت سطح CEFR"}
        </Button>
      </div>
    </div>
  );
}
