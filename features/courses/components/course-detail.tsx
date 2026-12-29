"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileDown,
  GraduationCap,
  Infinity as InfinityIcon,
  Layers,
  Lock,
  Play,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommentsSection } from "@/features/comments";
import { CheckoutDialog } from "@/features/orders";
import { formatToman } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import type {
  CourseDetail as CourseDetailType,
  CourseLesson,
  CourseSummary,
} from "../types/course.types";

const CEFR_PERSIAN_LABELS: Record<CefrLevel, string> = {
  A1: "مبتدی",
  A2: "مقدماتی",
  B1: "متوسط",
  B2: "فوق متوسط",
  C1: "پیشرفته",
  C2: "تسلط کامل",
};

function LanguageFlag({ language }: { language: Language }) {
  if (language === "english") {
    return (
      <span
        aria-hidden
        className="inline-flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] border border-black/10"
      >
        <svg viewBox="0 0 60 36" className="h-full w-full">
          <rect width="60" height="36" fill="#012169" />
          <path d="M0,0 L60,36 M60,0 L0,36" stroke="#fff" strokeWidth="6" />
          <path d="M0,0 L60,36 M60,0 L0,36" stroke="#C8102E" strokeWidth="3" />
          <path d="M30,0 V36 M0,18 H60" stroke="#fff" strokeWidth="10" />
          <path d="M30,0 V36 M0,18 H60" stroke="#C8102E" strokeWidth="6" />
        </svg>
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className="inline-flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[3px] border border-black/10"
    >
      <svg viewBox="0 0 60 36" className="h-full w-full">
        <rect width="60" height="12" y="0" fill="#111111" />
        <rect width="60" height="12" y="12" fill="#DD0000" />
        <rect width="60" height="12" y="24" fill="#FFCE00" />
      </svg>
    </span>
  );
}

interface CourseDetailProps {
  course: CourseDetailType;
  relatedCourses?: CourseSummary[];
}

export function CourseDetail({
  course,
  relatedCourses = [],
}: CourseDetailProps) {
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);

  const hasDiscount = course.discountPercent > 0;
  const totalMinutes = useMemo(
    () => course.lessons.reduce((sum, l) => sum + l.durationMinutes, 0),
    [course.lessons],
  );
  const freePreviewCount = useMemo(
    () => course.lessons.filter((l) => l.isFreePreview).length,
    [course.lessons],
  );

  const activeLesson: CourseLesson | null = useMemo(() => {
    if (activeLessonId === null) return null;
    return (
      course.lessons.find((l) => l.id === activeLessonId && !l.isLocked) ?? null
    );
  }, [activeLessonId, course.lessons]);

  const firstUnlockedLesson = useMemo(
    () => course.lessons.find((l) => !l.isLocked && l.videoUrl) ?? null,
    [course.lessons],
  );

  return (
    <div className="space-y-8">
      {/* Breadcrumbs & Back Bar */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Button
          variant="outline"
          size="sm"
          render={<Link href="/courses" />}
          className="h-8 gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold shadow-2xs"
        >
          <ArrowRight className="size-3.5" />
          بازگشت به دوره‌ها
        </Button>

        <nav
          aria-label="مسیر صفحه"
          className="flex flex-wrap items-center gap-1.5 text-muted-foreground"
        >
          <Link href="/courses" className="hover:text-primary">
            دوره‌های آموزشی
          </Link>
          <span>/</span>
          <span>{LANGUAGE_LABELS[course.language]}</span>
          <span>/</span>
          <span className="font-bold text-foreground">{course.title}</span>
        </nav>
      </div>

      {/* Hero Course Product Card */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-l from-primary/10 via-primary/5 to-card p-5 shadow-sm sm:p-7">
        <div className="grid items-center gap-6 lg:grid-cols-12">
          {/* Course Info */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-3 py-1 font-semibold text-primary">
                <span className="font-mono font-bold">{course.level}</span>
                <span>•</span>
                <span>{CEFR_PERSIAN_LABELS[course.level]}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground">
                <LanguageFlag language={course.language} />
                {LANGUAGE_LABELS[course.language]}
              </span>

              {course.isEnrolled && (
                <Badge className="gap-1 rounded-full bg-success text-success-foreground">
                  <CheckCircle2 className="size-3" />
                  ثبت‌نام شده
                </Badge>
              )}
            </div>

            <h1 className="text-2xl font-black leading-snug tracking-tight text-foreground sm:text-3xl">
              {course.title}
            </h1>

            <p className="text-sm leading-7 text-muted-foreground">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-muted-foreground">
              <Link
                href={`/instructors/${course.instructor.slug}`}
                className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-primary"
              >
                <GraduationCap className="size-4 text-primary" />
                مدرس: {course.instructor.user.fullName}
              </Link>
              <span className="inline-flex items-center gap-1">
                <Layers className="size-4 text-primary/80" />
                {course.lessons.length} جلسه آموزشی
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-4 text-primary/80" />
                {totalMinutes} دقیقه ویدیو
              </span>
              {freePreviewCount > 0 && (
                <span className="inline-flex items-center gap-1 font-semibold text-success">
                  <PlayCircle className="size-4" />
                  {freePreviewCount} جلسه پیش‌نمایش رایگان
                </span>
              )}
            </div>
          </div>

          {/* Media Box: Inline Video Player or Cover Thumbnail */}
          <div className="lg:col-span-5">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/80 bg-black shadow-md">
              {activeLesson?.videoUrl ? (
                <video
                  key={activeLesson.id}
                  controls
                  autoPlay
                  src={activeLesson.videoUrl}
                  poster={course.thumbnailUrl ?? undefined}
                  className="h-full w-full object-contain"
                />
              ) : (
                <>
                  {course.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/25 to-muted text-primary">
                      <BookOpen className="size-14" />
                    </div>
                  )}

                  {firstUnlockedLesson && (
                    <button
                      type="button"
                      onClick={() => setActiveLessonId(firstUnlockedLesson.id)}
                      className="group absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/35 text-white transition-colors hover:bg-black/45"
                    >
                      <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/40 transition-transform group-hover:scale-110">
                        <Play className="size-6 fill-current" />
                      </span>
                      <span className="rounded-full bg-black/60 px-3.5 py-1 text-xs font-bold backdrop-blur-sm">
                        پخش پیش‌نمایش رایگان
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>

            {activeLesson && (
              <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-primary/20 bg-primary/8 px-3 py-2 text-xs">
                <span className="truncate font-bold text-primary">
                  در حال پخش: {activeLesson.title}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveLessonId(null)}
                  className="shrink-0 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
                >
                  بستن پلیر
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky Checkout Sidebar */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Syllabus / Lessons Card */}
          <div className="rounded-3xl border border-border bg-card p-6 shadow-xs">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold text-foreground">
                  سرفصل و جلسات دوره
                </h2>
                <p className="text-xs text-muted-foreground">
                  روی هر جلسه باز کلیک کنید تا ویدیوی آن مستقیم در بالای صفحه
                  پخش شود.
                </p>
              </div>
              <Badge variant="secondary" className="rounded-full font-mono">
                {course.lessons.length} جلسه • {totalMinutes} دقیقه
              </Badge>
            </div>

            {course.lessons.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
                جلسات این دوره به زودی بارگذاری می‌شوند.
              </p>
            ) : (
              <div className="space-y-3">
                {course.lessons.map((lesson, idx) => {
                  const isPlayingThis = activeLesson?.id === lesson.id;
                  const canPlay = !lesson.isLocked && Boolean(lesson.videoUrl);

                  return (
                    <div
                      key={lesson.id}
                      className={cn(
                        "flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center",
                        isPlayingThis
                          ? "border-primary bg-primary/8 shadow-2xs"
                          : "border-border/80 bg-muted/25 hover:border-primary/35",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          disabled={!canPlay}
                          onClick={() => canPlay && setActiveLessonId(lesson.id)}
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform",
                            lesson.isLocked
                              ? "cursor-not-allowed bg-muted text-muted-foreground"
                              : isPlayingThis
                                ? "bg-primary text-primary-foreground shadow-sm"
                                : "bg-primary/12 text-primary hover:scale-105 hover:bg-primary hover:text-primary-foreground",
                          )}
                        >
                          {lesson.isLocked ? (
                            <Lock className="size-4" />
                          ) : (
                            <Play className="size-4 fill-current" />
                          )}
                        </button>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-foreground">
                              {idx + 1}. {lesson.title}
                            </span>
                            {lesson.isFreePreview && (
                              <Badge
                                variant="secondary"
                                className="rounded-full bg-success/15 text-[11px] text-success"
                              >
                                پیش‌نمایش رایگان
                              </Badge>
                            )}
                          </div>
                          {lesson.description && (
                            <p className="text-xs leading-6 text-muted-foreground">
                              {lesson.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2 self-end sm:self-center">
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="size-3.5" />
                          {lesson.durationMinutes} دقیقه
                        </span>

                        {!lesson.isLocked && lesson.attachmentUrl && (
                          <a
                            href={lesson.attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            download
                            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-primary/40 hover:text-primary"
                          >
                            <FileDown className="size-3" />
                            جزوه
                          </a>
                        )}

                        {canPlay ? (
                          <Button
                            type="button"
                            size="xs"
                            variant={isPlayingThis ? "default" : "outline"}
                            onClick={() => setActiveLessonId(lesson.id)}
                            className="rounded-full"
                          >
                            {isPlayingThis ? "در حال پخش" : "پخش ویدیو"}
                          </Button>
                        ) : (
                          <Badge variant="outline" className="rounded-full">
                            قفل شده
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Comments */}
          <CommentsSection commentableType="course" commentableId={course.id} />
        </div>

        {/* Sticky Sidebar */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Pricing & Checkout Card */}
          <div className="sticky top-20 space-y-5 rounded-3xl border border-border bg-card p-6 shadow-xs">
            <div className="space-y-2">
              <p className="text-xs font-bold text-primary">ثبت‌نام در دوره</p>

              {hasDiscount && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground line-through">
                    {formatToman(course.price)}
                  </span>
                  <Badge className="rounded-full bg-success text-success-foreground">
                    {course.discountPercent}٪ تخفیف
                  </Badge>
                </div>
              )}

              <div className="text-3xl font-black text-foreground">
                {course.finalPrice === 0
                  ? "رایگان"
                  : formatToman(course.finalPrice)}
              </div>

              {hasDiscount && (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-success">
                  <Sparkles className="size-3.5" />
                  سود شما از این تخفیف: {formatToman(course.savingsAmount)}
                </p>
              )}
            </div>

            <CheckoutDialog
              orderableType="course"
              orderableId={course.id}
              title={course.title}
              price={course.finalPrice}
              disabled={course.isEnrolled}
              buttonLabel={
                course.isEnrolled
                  ? "شما در این دوره ثبت‌نام کرده‌اید"
                  : "ثبت‌نام و شروع یادگیری"
              }
            />

            <div className="space-y-2.5 border-t border-border pt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <InfinityIcon className="size-4 shrink-0 text-primary" />
                <span>دسترسی همیشگی به تمام ویدیوها و آپدیت‌های بعدی</span>
              </div>
              <div className="flex items-center gap-2">
                <FileDown className="size-4 shrink-0 text-primary" />
                <span>دانلود مستقیم جزوه‌ها و فایل‌های تمرینی PDF</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="size-4 shrink-0 text-primary" />
                <span>مناسب آمادگی آزمون و مکالمه کاربردی</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-primary" />
                <span>پشتیبانی و پرسش‌وپاسخ مستقیم در بخش دیدگاه‌ها</span>
              </div>
            </div>
          </div>

          {/* Related Courses */}
          {relatedCourses.length > 0 && (
            <div className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-base font-extrabold text-foreground">
                دوره‌های مرتبط
              </h2>
              <div className="space-y-3">
                {relatedCourses.map((item) => (
                  <Link
                    key={item.id}
                    href={`/courses/${item.slug}`}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/20 p-2.5 transition-all hover:border-primary/40 hover:bg-card hover:shadow-xs"
                  >
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 to-muted">
                      {item.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary/70">
                          <BookOpen className="size-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="line-clamp-1 text-sm font-bold text-foreground group-hover:text-primary">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="font-mono font-bold text-primary">
                          {item.level}
                        </span>
                        <span>•</span>
                        <span>{formatToman(item.finalPrice)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
