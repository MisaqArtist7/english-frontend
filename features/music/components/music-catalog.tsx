"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Disc3,
  Globe,
  LayoutGrid,
  Music,
  Play,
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
  SONG_GENRE_LABELS,
  type SongGenre,
  type SongItem,
} from "../types/song.types";

const PAGE_SIZE = 6;
const GENRES = Object.keys(SONG_GENRE_LABELS) as SongGenre[];

export function MusicCatalog({
  songs,
  isMock,
}: {
  songs: SongItem[];
  isMock: boolean;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");
  const [genre, setGenre] = useState<"all" | SongGenre>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      if (language !== "all" && song.language !== language) return false;
      if (level !== "all" && song.level !== level) return false;
      if (genre !== "all" && song.genre !== genre) return false;
      if (!q) return true;
      return (
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        (song.description ?? "").toLowerCase().includes(q) ||
        song.lyrics.toLowerCase().includes(q)
      );
    });
  }, [songs, language, level, genre, query]);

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
    setGenre("all");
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

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/85 px-3.5 py-1.5 text-xs font-semibold text-primary">
              <Music className="size-3.5" />
              <span>یادگیری زبان با موسیقی • متن دوزبانه + بازی جای خالی</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                یادگیری زبان با{" "}
                <span className="text-primary">موسیقی و ترجمه آهنگ</span>
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                آهنگ‌های انگلیسی و آلمانی را همراه با متن کامل (Lyrics)، ترجمه
                فارسی خط‌به‌خط، تغییر سرعت پخش و بازی شنیداری جای خالی گوش بدهید.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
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
                شروع به شنیدن
              </Button>

              <div className="relative w-full max-w-xs">
                <Search className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="جستجو در نام آهنگ یا خواننده..."
                  className="h-11 rounded-full border-border/80 bg-background/90 pr-10 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
            <div className="flex size-36 items-center justify-center rounded-full border-4 border-primary/25 bg-gradient-to-br from-primary/20 via-primary/10 to-card shadow-xl shadow-primary/15">
              <Disc3 className="size-16 animate-spin text-primary [animation-duration:9s]" />
            </div>
          </div>
        </div>
      </section>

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

          {(["all", "english", "german"] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                setLanguage(lang);
                setCurrentPage(1);
              }}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all",
                language === lang
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground hover:border-primary/40",
              )}
            >
              <Globe className="size-3.5" />
              {lang === "all" ? "همه زبان‌ها" : LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>

        {/* Genre Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setGenre("all");
              setCurrentPage(1);
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium",
              genre === "all"
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            همه سبک‌ها
          </button>
          {GENRES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGenre(g);
                setCurrentPage(1);
              }}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium",
                genre === g
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {SONG_GENRE_LABELS[g]}
            </button>
          ))}
        </div>
      </div>

      {isMock && (
        <div className="rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه موسیقی نمایش داده می‌شوند (پس از اجرای مایگریشن روی
          دیتابیس، آهنگ‌های ثبت‌شده در پنل ادمین نمایش داده می‌شوند).
        </div>
      )}

      {/* Songs Grid */}
      {paginated.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <Music className="size-8 text-primary/70" />
          <p className="text-base font-bold">آهنگی با این فیلتر پیدا نشد</p>
          <Button
            size="sm"
            variant="outline"
            onClick={resetFilters}
            className="gap-1.5 rounded-full"
          >
            <RotateCcw className="size-3.5" />
            نمایش همه آهنگ‌ها
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {paginated.map((song) => (
            <Link
              key={song.id}
              href={`/music/${song.slug}`}
              className="group flex items-stretch gap-3.5 rounded-2xl border border-border/80 bg-card p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
            >
              {/* Album Cover */}
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/25 via-primary/10 to-muted sm:h-32 sm:w-32">
                {song.coverImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={song.coverImageUrl}
                    alt={song.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-primary/75">
                    <Disc3 className="size-10" />
                  </div>
                )}

                <span className="absolute top-2 right-2 rounded-lg bg-primary px-2 py-0.5 font-mono text-[11px] font-bold text-primary-foreground shadow-sm">
                  {song.level}
                </span>
              </div>

              {/* Song Info */}
              <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <div className="space-y-1">
                  <h2 className="line-clamp-1 text-base font-extrabold text-foreground group-hover:text-primary">
                    {song.title}
                  </h2>
                  <p className="truncate text-xs font-semibold text-primary">
                    {song.artist}
                  </p>
                  {song.description && (
                    <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                      {song.description}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    {song.durationMinutes !== null && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3 text-primary/80" />
                        {song.durationMinutes} دقیقه
                      </span>
                    )}
                    <span>
                      {SONG_GENRE_LABELS[song.genre as SongGenre] ?? song.genre}
                    </span>
                  </div>

                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm shadow-primary/30 transition-transform group-hover:scale-105">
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
        <nav className="flex items-center justify-center gap-2 pt-2">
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
