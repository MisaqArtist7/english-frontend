"use client";

import { useMemo, useState } from "react";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import type { CourseSummary } from "../types/course.types";
import { CourseCard } from "./course-card";

export function CoursesCatalog({
  courses,
  isMock,
}: {
  courses: CourseSummary[];
  isMock: boolean;
}) {
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");

  const filtered = useMemo(() => {
    return courses.filter((course) => {
      if (language !== "all" && course.language !== language) return false;
      if (level !== "all" && course.level !== level) return false;
      return true;
    });
  }, [courses, language, level]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <BookOpen className="size-3.5" />
            دوره‌های ویدیویی ساختاریافته
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            دوره‌های ضبط‌شده انگلیسی و آلمانی
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            دوره‌های خودآموز با جلسات پیش‌نمایش رایگان، جزوه‌های قابل دانلود و
            قیمت‌گذاری شفاف همراه با تخفیف.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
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
              سطح CEFR:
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

      {isMock && (
        <div className="rounded-xl border border-info/30 bg-info/10 px-4 py-3 text-xs text-foreground">
          در حال نمایش داده‌های نمونه مطابق با قرارداد API (با اجرای بکند روی{" "}
          <span className="font-mono">GET /api/v1/courses</span> داده‌های واقعی
          بارگذاری می‌شوند).
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          دوره‌ای با فیلتر انتخاب‌شده پیدا نشد.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}
