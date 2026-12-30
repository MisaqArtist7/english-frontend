"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Globe,
  Headphones,
  LayoutGrid,
  RotateCcw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import {
  BOOK_CATEGORY_LABELS,
  type BookCategory,
  type BookItem,
} from "../types/book.types";

const PAGE_SIZE = 6;
const CATEGORIES = Object.keys(BOOK_CATEGORY_LABELS) as BookCategory[];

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

export function BooksCatalog({
  books,
  isMock,
}: {
  books: BookItem[];
  isMock: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");
  const [category, setCategory] = useState<"all" | BookCategory>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((book) => {
      if (language !== "all" && book.language !== language) return false;
      if (level !== "all" && book.level !== level) return false;
      if (category !== "all" && book.category !== category) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        (book.author ?? "").toLowerCase().includes(q) ||
        (book.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [books, language, level, category, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, safePage]);

  function resetFilters() {
    setQuery("");
    setLanguage("all");
    setLevel("all");
    setCategory("all");
    setCurrentPage(1);
  }

  return (
    <div className="space-y-8">
      {/* Boxed Rounded Hero Banner + Floating Intro/Search Card */}
      <div>
        <section className="overflow-hidden rounded-3xl border border-border/80 bg-muted/40 shadow-sm">
          <div className="relative h-[200px] w-full overflow-hidden sm:h-[300px] md:h-[380px] lg:h-[440px]">
            <Image
              src="/images/banners/books-section.webp"
              alt="بنر کتابخانه و دانلود کتاب‌های آموزشی زبان"
              fill
              priority
              sizes="90vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/15 to-black/10"
            />
          </div>
        </section>

        {/* Rounded Intro & Search Bar */}
        <div className="relative z-10 mx-auto -mt-3 flex w-[90%] flex-col gap-4 rounded-2xl border border-border/80 bg-card px-5 py-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <h1 className="flex items-center gap-2 text-lg font-black text-foreground sm:text-xl">
              <BookMarked className="size-5 text-primary" />
              دانلود کتاب‌های آموزشی زبان
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              مجموعه داستان‌های سطح‌بندی‌شده (A1 تا C2)، منابع آیلتس، گرامر و
              واژگان با فرمت PDF و نسخه صوتی.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="جستجو در نام کتاب یا نویسنده..."
                className="h-10 rounded-full pr-10 text-xs sm:text-sm"
              />
            </div>

            <Button
              size="sm"
              onClick={() =>
                listRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
              className="h-10 gap-1.5 rounded-full px-5"
            >
              <BookOpen className="size-4" />
              مشاهده کتاب‌ها
            </Button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div ref={listRef} className="space-y-3">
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
                : "border-border bg-card text-foreground hover:border-primary/40",
            )}
          >
            <LayoutGrid className="size-3.5" />
            همه سطوح
          </button>

          {CEFR_LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                setLevel(lvl);
                setCurrentPage(1);
              }}
              className={cn(
                "inline-flex h-9 min-w-10 items-center justify-center rounded-full border px-3 font-mono text-xs font-bold transition-all",
                level === lvl
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40",
              )}
            >
              {lvl}
            </button>
          ))}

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
                : "border-border bg-card text-foreground hover:border-primary/40",
            )}
          >
            <Globe className="size-3.5" />
            همه زبان‌ها
          </button>

          {(["english", "german"] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                setLanguage(lang);
                setCurrentPage(1);
              }}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-all",
                language === lang
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              <LanguageFlag language={lang} />
              {LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setCurrentPage(1);
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-all",
              category === "all"
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            همه موضوعات
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setCurrentPage(1);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-all",
                category === cat
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {BOOK_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {isMock && (
        <div className="rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه کتابخانه نمایش داده می‌شوند (پس از اجرای مایگریشن روی
          دیتابیس، کتاب‌های واقعی نمایش داده می‌شوند).
        </div>
      )}

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <BookOpen className="size-8 text-primary/70" />
          <p className="text-base font-bold">کتابی با این فیلتر پیدا نشد</p>
          <Button
            size="sm"
            variant="outline"
            onClick={resetFilters}
            className="gap-1.5 rounded-full"
          >
            <RotateCcw className="size-3.5" />
            نمایش همه کتاب‌ها
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {paginated.map((book) => (
            <Link
              key={book.id}
              href={`/books/${book.slug}`}
              className="group flex items-stretch gap-4 rounded-2xl border border-border/80 bg-card p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
            >
              {/* Book Cover */}
              <div className="relative h-36 w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/25 via-primary/12 to-muted shadow-xs sm:h-40 sm:w-28">
                {book.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.coverImageUrl}
                    alt={book.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-2 text-center text-primary">
                    <BookMarked className="size-8" />
                    <span className="line-clamp-2 text-[10px] font-bold">
                      {BOOK_CATEGORY_LABELS[book.category as BookCategory] ??
                        "کتاب"}
                    </span>
                  </div>
                )}

                <span className="absolute top-2 right-2 rounded-md bg-primary px-2 py-0.5 font-mono text-[10px] font-bold text-primary-foreground shadow-sm">
                  {book.level}
                </span>
              </div>

              {/* Details */}
              <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 font-medium text-foreground">
                      <LanguageFlag language={book.language} />
                      {LANGUAGE_LABELS[book.language]}
                    </span>
                    <span>•</span>
                    <span>
                      {BOOK_CATEGORY_LABELS[book.category as BookCategory] ??
                        book.category}
                    </span>
                  </div>

                  <h2 className="line-clamp-2 text-sm font-extrabold leading-6 text-foreground transition-colors group-hover:text-primary sm:text-base">
                    {book.title}
                  </h2>

                  {book.author && (
                    <p className="truncate text-xs text-muted-foreground">
                      نویسنده: {book.author}
                    </p>
                  )}

                  {book.description && (
                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {book.description}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-2.5">
                    {book.pagesCount && (
                      <span className="inline-flex items-center gap-1">
                        <FileText className="size-3.5 text-primary/80" />
                        {book.pagesCount} ص
                      </span>
                    )}
                    {book.audioUrl && (
                      <span className="inline-flex items-center gap-1 text-primary">
                        <Headphones className="size-3.5" />
                        صوتی
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Download className="size-3.5" />
                      {book.downloadsCount}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 font-bold text-primary">
                    دانلود
                    <ArrowLeft className="size-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="صفحه‌بندی کتاب‌ها"
          className="flex items-center justify-center gap-2 pt-2"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => setCurrentPage(page)}
              className={cn(
                "inline-flex size-9 items-center justify-center rounded-full border text-xs font-bold",
                page === safePage
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card",
              )}
            >
              {page}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
        </nav>
      )}
    </div>
  );
}
