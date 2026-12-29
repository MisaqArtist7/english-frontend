"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpDown,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Globe,
  GraduationCap,
  Layers,
  LayoutGrid,
  Play,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatToman } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import type { CourseSummary } from "../types/course.types";

const PAGE_SIZE = 6;
type SortOption = "newest" | "cheapest" | "expensive" | "discount";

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

export function CoursesCatalog({
  courses,
  isMock,
}: {
  courses: CourseSummary[];
  isMock: boolean;
}) {
  const searchParams = useSearchParams();
  const listRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();

    const filtered = courses.filter((course) => {
      if (language !== "all" && course.language !== language) return false;
      if (level !== "all" && course.level !== level) return false;
      if (!q) return true;
      const haystack =
        `${course.title} ${course.description} ${course.instructor.user.fullName} ${course.level} ${LANGUAGE_LABELS[course.language]}`.toLowerCase();
      return haystack.includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "cheapest") return a.finalPrice - b.finalPrice;
      if (sortBy === "expensive") return b.finalPrice - a.finalPrice;
      if (sortBy === "discount") return b.discountPercent - a.discountPercent;
      return b.id - a.id;
    });
  }, [courses, language, level, query, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedCourses = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  function handleResetFilters() {
    setQuery("");
    setLanguage("all");
    setLevel("all");
    setSortBy("newest");
    setCurrentPage(1);
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-l from-primary/14 via-primary/6 to-card px-6 py-8 shadow-sm sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -left-16 size-64 rounded-full bg-primary/15 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -bottom-24 size-64 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/85 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-2xs backdrop-blur-sm">
              <BookOpen className="size-3.5" />
              <span>دوره‌های ویدیویی ساختاریافته • سطوح A1 تا C2</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl lg:text-[2.6rem] lg:leading-[1.2]">
                دوره‌های جامع{" "}
                <span className="text-primary">انگلیسی و آلمانی</span>
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                یادگیری اصولی با جلسات پیش‌نمایش رایگان، جزوه‌های قابل دانلود،
                پشتیبانی مدرس و دسترسی همیشگی به ویدیوها.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="lg"
                onClick={() =>
                  listRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
                }
                className="gap-2 rounded-full px-6 shadow-md shadow-primary/25"
              >
                <Play className="size-4 fill-current" />
                مشاهده دوره‌ها
              </Button>

              <div className="relative w-full max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="جستجو در عنوان دوره یا استاد..."
                  className="h-11 rounded-full border-border/80 bg-background/90 pr-10 text-sm shadow-2xs backdrop-blur-sm"
                />
              </div>
            </div>
          </div>

          {/* Right/End Stats Card Motif */}
          <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
            <div className="grid w-full max-w-xs grid-cols-2 gap-3">
              <div className="rounded-2xl border border-primary/20 bg-card/90 p-4 shadow-sm backdrop-blur-sm">
                <GraduationCap className="size-6 text-primary" />
                <p className="mt-2 text-xl font-black text-foreground">
                  {courses.length}+
                </p>
                <p className="text-xs text-muted-foreground">دوره فعال</p>
              </div>
              <div className="rounded-2xl border border-primary/20 bg-card/90 p-4 shadow-sm backdrop-blur-sm">
                <Sparkles className="size-6 text-primary" />
                <p className="mt-2 text-xl font-black text-foreground">۱۰۰٪</p>
                <p className="text-xs text-muted-foreground">دسترسی دائمی</p>
              </div>
              <div className="col-span-2 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/10 p-3.5 text-xs font-semibold text-primary">
                <PlayCircle className="size-5 shrink-0" />
                <span>جلسه اول اکثر دوره‌ها به‌صورت رایگان باز است!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sort Bar */}
      <div
        ref={listRef}
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setLevel("all");
              setCurrentPage(1);
            }}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all",
              level === "all"
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
            )}
          >
            <LayoutGrid className="size-3.5" />
            همه سطوح
          </button>

          {CEFR_LEVELS.map((lvl) => {
            const active = level === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setLevel(lvl);
                  setCurrentPage(1);
                }}
                className={cn(
                  "inline-flex h-9 min-w-10 items-center justify-center rounded-full border px-3 font-mono text-xs font-bold transition-all",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {lvl}
              </button>
            );
          })}

          <span
            aria-hidden
            className="mx-1 hidden h-6 w-px bg-border sm:inline-block"
          />

          <button
            type="button"
            onClick={() => {
              setLanguage("all");
              setCurrentPage(1);
            }}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all",
              language === "all"
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
            )}
          >
            <Globe className="size-3.5" />
            همه زبان‌ها
          </button>

          {(["english", "german"] as const).map((lang) => {
            const active = language === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setLanguage(lang);
                  setCurrentPage(1);
                }}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-all",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
                )}
              >
                <LanguageFlag language={lang} />
                {LANGUAGE_LABELS[lang]}
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end lg:self-auto">
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="pointer-events-none absolute right-3 size-3.5 text-muted-foreground" />
            <select
              aria-label="مرتب‌سازی دوره‌ها"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setCurrentPage(1);
              }}
              className="h-9 cursor-pointer appearance-none rounded-full border border-border bg-card pr-8 pl-4 text-xs font-semibold text-foreground outline-none transition-colors hover:border-primary/40 focus:border-primary"
            >
              <option value="newest">جدیدترین‌ها</option>
              <option value="discount">بیشترین تخفیف</option>
              <option value="cheapest">ارزان‌ترین</option>
              <option value="expensive">گران‌ترین</option>
            </select>
          </div>
        </div>
      </div>

      {isMock && (
        <div className="rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          در حال نمایش داده‌های نمونه مطابق با قرارداد API (با اجرای بکند روی{" "}
          <span className="font-mono">GET /api/v1/courses</span> داده‌های واقعی
          بارگذاری می‌شوند).
        </div>
      )}

      {/* Courses Grid */}
      {paginatedCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="size-6" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-bold text-foreground">
              دوره‌ای با این فیلتر پیدا نشد
            </p>
            <p className="text-xs text-muted-foreground">
              فیلتر سطح، زبان یا عبارت جستجو را تغییر دهید.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={handleResetFilters}
            className="mt-1 gap-1.5 rounded-full"
          >
            <RotateCcw className="size-3.5" />
            نمایش همه دوره‌ها
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {paginatedCourses.map((course) => {
            const hasDiscount = course.discountPercent > 0;
            return (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-primary/45 hover:shadow-lg"
              >
                {/* Cover Image */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-gradient-to-br from-primary/20 via-primary/10 to-muted">
                  {course.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-primary/60">
                      <BookOpen className="size-12" />
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span className="rounded-lg bg-primary px-2.5 py-0.5 font-mono text-xs font-bold text-primary-foreground shadow-sm">
                      {course.level}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-card/95 px-2.5 py-0.5 text-[11px] font-bold text-foreground shadow-sm backdrop-blur-sm">
                      <LanguageFlag language={course.language} />
                      {LANGUAGE_LABELS[course.language]}
                    </span>
                  </div>

                  {hasDiscount && (
                    <span className="absolute top-3 left-3 rounded-lg bg-success px-2.5 py-0.5 text-xs font-bold text-success-foreground shadow-sm">
                      {course.discountPercent}٪ تخفیف
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <h2 className="line-clamp-2 text-base font-extrabold leading-7 text-foreground transition-colors group-hover:text-primary">
                      {course.title}
                    </h2>
                    <p className="line-clamp-2 text-xs leading-6 text-muted-foreground">
                      {course.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground/90">
                        <GraduationCap className="size-3.5 text-primary" />
                        {course.instructor.user.fullName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Layers className="size-3.5 text-primary/80" />
                        {course.lessonsCount} جلسه
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border/80 pt-3">
                      <div className="flex flex-col">
                        {hasDiscount && (
                          <span className="text-[11px] text-muted-foreground line-through">
                            {formatToman(course.price)}
                          </span>
                        )}
                        <span className="text-base font-black text-foreground">
                          {course.finalPrice === 0
                            ? "رایگان"
                            : formatToman(course.finalPrice)}
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        مشاهده دوره
                        <ArrowLeft className="size-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="صفحه‌بندی دوره‌ها"
          className="flex items-center justify-center gap-2 pt-2"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            aria-label="صفحه قبلی"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
            (page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={cn(
                  "inline-flex size-9 items-center justify-center rounded-full border text-xs font-bold transition-all",
                  page === safePage
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
                )}
              >
                {page}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            aria-label="صفحه بعدی"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
