"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Headphones,
  LayoutGrid,
  Play,
  RotateCcw,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import type { PodcastItem } from "../types/podcast.types";

const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const PAGE_SIZE = 6;

type SortOption = "newest" | "oldest" | "shortest" | "longest";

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

export function PodcastsCatalog({
  podcasts,
  isMock,
}: {
  podcasts: PodcastItem[];
  isMock: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [selectedLevel, setSelectedLevel] = useState<"all" | CefrLevel>("all");
  const [selectedLanguage, setSelectedLanguage] = useState<"all" | Language>(
    "all",
  );
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = podcasts.filter((item) => {
      if (selectedLevel !== "all" && item.level !== selectedLevel) return false;
      if (selectedLanguage !== "all" && item.language !== selectedLanguage) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q) ||
        item.transcription.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "newest") return b.id - a.id;
      if (sortBy === "oldest") return a.id - b.id;
      const durA = a.durationMinutes ?? 0;
      const durB = b.durationMinutes ?? 0;
      if (sortBy === "shortest") return durA - durB;
      return durB - durA;
    });
  }, [podcasts, selectedLevel, selectedLanguage, searchQuery, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedPodcasts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, safePage]);

  function handleResetFilters() {
    setSelectedLevel("all");
    setSelectedLanguage("all");
    setSearchQuery("");
    setSortBy("newest");
    setCurrentPage(1);
  }

  function scrollToEpisodes() {
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="space-y-8">
      {/* Boxed Rounded Hero Banner + Floating Intro/Search Card */}
      <div>
        <section className="overflow-hidden rounded-3xl border border-border/80 bg-[#142c3c] shadow-sm">
          <div className="relative h-[200px] w-full overflow-hidden sm:h-[300px] md:h-[380px] lg:h-[440px]">
            <Image
              src="/images/banners/podcast-section.webp"
              alt="بنر پادکست‌های آموزشی زبان"
              fill
              priority
              sizes="90vw"
              className="object-cover object-center"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/10 to-black/10"
            />
          </div>
        </section>

        {/* Rounded Intro & Search Bar */}
        <div className="relative z-10 mx-auto -mt-3 flex w-[90%] flex-col gap-4 rounded-2xl border border-border/80 bg-card px-5 py-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <h1 className="flex items-center gap-2 text-lg font-black text-foreground sm:text-xl">
              <Headphones className="size-5 text-primary" />
              پادکست‌های تقویت شنیداری زبان
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              مکالمات واقعی، زبان کاربردی و تمرین شنیداری روزانه همراه با متن
              کامل اپیزودها.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="جستجو در پادکست‌ها..."
                className="h-10 rounded-full pr-10 text-xs sm:text-sm"
              />
            </div>

            <Button
              size="sm"
              onClick={scrollToEpisodes}
              className="h-10 gap-1.5 rounded-full px-5"
            >
              <Play className="size-3.5 fill-current" />
              شروع به شنیدن
            </Button>
          </div>
        </div>
      </div>

      {/* Filter & Sort Bar */}
      <div
        ref={listRef}
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Level Filters */}
          <button
            type="button"
            onClick={() => {
              setSelectedLevel("all");
              setCurrentPage(1);
            }}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all",
              selectedLevel === "all"
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
            )}
          >
            <LayoutGrid className="size-3.5" />
            همه سطوح
          </button>

          {LEVELS.map((lvl) => {
            const active = selectedLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl);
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

          {/* Language Filters */}
          <button
            type="button"
            onClick={() => {
              setSelectedLanguage("all");
              setCurrentPage(1);
            }}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all",
              selectedLanguage === "all"
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
            )}
          >
            <Globe className="size-3.5" />
            همه زبان‌ها
          </button>

          {(["english", "german"] as const).map((lang) => {
            const active = selectedLanguage === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => {
                  setSelectedLanguage(lang);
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

        {/* Sort Selector */}
        <div className="flex shrink-0 items-center gap-2 self-end lg:self-auto">
          <div className="relative inline-flex items-center">
            <ArrowUpDown className="pointer-events-none absolute right-3 size-3.5 text-muted-foreground" />
            <select
              aria-label="مرتب‌سازی پادکست‌ها"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setCurrentPage(1);
              }}
              className="h-9 cursor-pointer appearance-none rounded-full border border-border bg-card pr-8 pl-4 text-xs font-semibold text-foreground outline-none transition-colors hover:border-primary/40 focus:border-primary"
            >
              <option value="newest">جدیدترین‌ها</option>
              <option value="oldest">قدیمی‌ترین‌ها</option>
              <option value="shortest">کوتاه‌ترین</option>
              <option value="longest">طولانی‌ترین</option>
            </select>
          </div>
        </div>
      </div>

      {isMock && (
        <div className="rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه مطابق با{" "}
          <span className="font-mono">GET /api/v1/podcasts</span> نمایش داده
          می‌شوند.
        </div>
      )}

      {/* Episode Cards Grid (3-Column Horizontal Cards) */}
      {paginatedPodcasts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Headphones className="size-6" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-bold text-foreground">
              اپیزودی با این فیلتر پیدا نشد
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
            نمایش همه اپیزودها
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {paginatedPodcasts.map((podcast) => (
            <Link
              key={podcast.id}
              href={`/podcasts/${podcast.slug}`}
              className="group flex items-stretch gap-3.5 rounded-2xl border border-border/80 bg-card p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
            >
              {/* Cover Thumbnail */}
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-muted sm:h-32 sm:w-32">
                {podcast.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={podcast.coverImageUrl}
                    alt={podcast.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-primary/70">
                    <Headphones className="size-8" />
                    {podcast.episodeNumber !== null && (
                      <span className="font-mono text-[11px] font-bold">
                        EP #{podcast.episodeNumber}
                      </span>
                    )}
                  </div>
                )}

                {/* Level Pill Badge */}
                <span className="absolute top-2 right-2 rounded-lg bg-primary px-2 py-0.5 font-mono text-[11px] font-bold text-primary-foreground shadow-sm">
                  {podcast.level}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <div className="space-y-1">
                  <h2 className="line-clamp-1 text-base font-extrabold text-foreground transition-colors group-hover:text-primary">
                    {podcast.title}
                  </h2>
                  <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {podcast.description || podcast.transcription}
                  </p>
                </div>

                {/* Footer Meta + Play Button */}
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
                    {podcast.durationMinutes !== null && (
                      <span className="inline-flex items-center gap-1 whitespace-nowrap">
                        <Headphones className="size-3.5 text-primary/80" />
                        {podcast.durationMinutes} دقیقه
                      </span>
                    )}
                    {podcast.durationMinutes !== null && (
                      <span aria-hidden className="text-border">
                        |
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <LanguageFlag language={podcast.language} />
                      {LANGUAGE_LABELS[podcast.language]}
                    </span>
                  </div>

                  <span
                    aria-hidden
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm shadow-primary/30 transition-transform duration-200 group-hover:scale-105"
                  >
                    <Play className="size-4 fill-current" />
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
          aria-label="صفحه‌بندی پادکست‌ها"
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
            (page) => {
              const active = page === safePage;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-full border text-xs font-bold transition-all",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card text-foreground hover:border-primary/40 hover:text-primary",
                  )}
                >
                  {page}
                </button>
              );
            },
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
