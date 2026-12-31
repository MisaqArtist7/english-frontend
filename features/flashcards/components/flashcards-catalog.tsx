"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Bookmark,
  Globe,
  Layers,
  LayoutGrid,
  RotateCcw,
  RotateCw,
  Search,
  Volume2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  FLASHCARD_CATEGORY_LABELS,
  PART_OF_SPEECH_LABELS,
  type FlashcardCategory,
  type FlashcardExample,
  type FlashcardItem,
  type PartOfSpeech,
} from "../types/flashcard.types";

const CATEGORIES = Object.keys(
  FLASHCARD_CATEGORY_LABELS,
) as FlashcardCategory[];

const STORAGE_KEY = "vocalin:saved-flashcards";

function normalizeExamples(raw: unknown): FlashcardExample[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is FlashcardExample =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as FlashcardExample).sentence === "string" &&
      typeof (item as FlashcardExample).translationFa === "string",
  );
}

export function FlashcardsCatalog({
  flashcards,
  isMock,
}: {
  flashcards: FlashcardItem[];
  isMock: boolean;
}) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");
  const [category, setCategory] = useState<"all" | FlashcardCategory>("all");
  const [onlySaved, setOnlySaved] = useState(false);

  const [savedIds, setSavedIds] = useState<number[]>([]);
  // For touch devices: tapping a card toggles flip
  const [flippedIds, setFlippedIds] = useState<number[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSavedIds(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return flashcards.filter((card) => {
      if (language !== "all" && card.language !== language) return false;
      if (level !== "all" && card.level !== level) return false;
      if (category !== "all" && card.category !== category) return false;
      if (onlySaved && !savedIds.includes(card.id)) return false;
      if (!q) return true;
      const examplesText = normalizeExamples(card.examples)
        .map((e) => `${e.sentence} ${e.translationFa}`)
        .join(" ")
        .toLowerCase();
      return (
        card.word.toLowerCase().includes(q) ||
        card.meaningFa.toLowerCase().includes(q) ||
        examplesText.includes(q)
      );
    });
  }, [flashcards, language, level, category, onlySaved, savedIds, query]);

  function speakText(text: string, lang: Language) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "german" ? "de-DE" : "en-US";
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  }

  function toggleSave(id: number) {
    setSavedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function toggleFlip(id: number) {
    setFlippedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function resetFilters() {
    setQuery("");
    setLanguage("all");
    setLevel("all");
    setCategory("all");
    setOnlySaved(false);
  }

  return (
    <div className="space-y-8">
      {/* Boxed Rounded Hero Banner + Floating Intro/Search Card */}
      <div>
        <section className="overflow-hidden rounded-3xl border border-border/80 bg-muted/40 shadow-sm">
          <div className="relative h-[220px] w-full overflow-hidden sm:h-[310px] md:h-[400px] lg:h-[480px]">
            <Image
              src="/images/banners/vocab-section.webp"
              alt="بنر فلش‌کارت واژگان انگلیسی و آلمانی"
              fill
              priority
              sizes="90vw"
              className="object-cover object-[50%_60%]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/15 to-black/10"
            />
          </div>
        </section>

        <div className="relative z-10 mx-auto -mt-3 flex w-[90%] flex-col gap-4 rounded-2xl border border-border/80 bg-card px-5 py-4 shadow-xs lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div className="space-y-1">
            <h1 className="flex items-center gap-2 text-lg font-black text-foreground sm:text-xl">
              <Layers className="size-5 text-primary" />
              فلش‌کارت واژگان انگلیسی و آلمانی
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              موس را روی هر کارت ببرید (یا در موبایل لمس کنید) تا پشت کارت برگردد
              و معنی فارسی همراه با جملات مثال و ترجمه را ببینید.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در کلمه یا معنی فارسی..."
              className="h-10 rounded-full pr-10 text-xs sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLevel("all")}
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
              onClick={() => setLevel(lvl)}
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
              onClick={() => setLanguage(lang)}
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

          <button
            type="button"
            onClick={() => setOnlySaved((prev) => !prev)}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-all",
              onlySaved
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "border-border bg-card text-foreground hover:border-primary/40",
            )}
          >
            <Bookmark
              className={cn("size-3.5", onlySaved && "fill-current")}
            />
            ذخیره‌شده‌ها ({savedIds.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium",
              category === "all"
                ? "border-primary/40 bg-primary/12 text-primary"
                : "border-border bg-card text-muted-foreground",
            )}
          >
            همه موضوعات
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium",
                category === cat
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {FLASHCARD_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {isMock && (
        <div className="rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه فلش‌کارت نمایش داده می‌شوند (پس از اجرای مایگریشن روی
          دیتابیس، کارت‌های ثبت‌شده از پنل ادمین نمایش داده می‌شوند).
        </div>
      )}

      {/* 3D Flip Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <p className="text-base font-bold">فلش‌کارتی با این فیلتر پیدا نشد</p>
          <Button
            size="sm"
            variant="outline"
            onClick={resetFilters}
            className="gap-1.5 rounded-full"
          >
            <RotateCcw className="size-3.5" />
            نمایش همه کارت‌ها
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((card) => {
            const isSaved = savedIds.includes(card.id);
            const isFlipped = flippedIds.includes(card.id);
            const examples = normalizeExamples(card.examples);

            return (
              <div
                key={card.id}
                onClick={() => toggleFlip(card.id)}
                className="group h-[340px] cursor-pointer [perspective:1200px]"
              >
                <div
                  className={cn(
                    "relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]",
                    isFlipped && "[transform:rotateY(180deg)]",
                  )}
                >
                  {/* FRONT FACE */}
                  <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-6 shadow-sm [backface-visibility:hidden]">
                    {/* Top Meta */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className="rounded-full font-mono text-[11px]">
                          {card.level}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className="rounded-full text-[11px]"
                        >
                          {LANGUAGE_LABELS[card.language]}
                        </Badge>
                        {card.partOfSpeech && (
                          <Badge
                            variant="outline"
                            className="rounded-full text-[11px]"
                          >
                            {PART_OF_SPEECH_LABELS[
                              card.partOfSpeech as PartOfSpeech
                            ] ?? card.partOfSpeech}
                          </Badge>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSave(card.id);
                        }}
                        title={isSaved ? "حذف از ذخیره‌شده‌ها" : "ذخیره کارت"}
                        className={cn(
                          "flex size-8 items-center justify-center rounded-full transition-colors hover:bg-muted",
                          isSaved ? "text-primary" : "text-muted-foreground",
                        )}
                      >
                        <Bookmark
                          className={cn("size-4", isSaved && "fill-current")}
                        />
                      </button>
                    </div>

                    {/* Center Word */}
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                      <h2
                        dir="ltr"
                        className="text-3xl font-black tracking-tight text-foreground sm:text-4xl"
                      >
                        {card.word}
                      </h2>

                      {card.phonetic && (
                        <p
                          dir="ltr"
                          className="font-mono text-sm text-muted-foreground"
                        >
                          {card.phonetic}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(card.word, card.language);
                        }}
                        className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                      >
                        <Volume2 className="size-4" />
                        پخش تلفظ
                      </button>
                    </div>

                    {/* Bottom Hint */}
                    <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                      <RotateCw className="size-3.5 text-primary/70" />
                      <span>برای دیدن معنی و جملات مثال، موس را روی کارت ببرید</span>
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-primary/35 bg-gradient-to-b from-primary/10 via-card to-card p-5 shadow-md [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    {/* Meaning Header */}
                    <div className="space-y-1.5 border-b border-border/80 pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-bold text-primary"
                        >
                          {card.word}
                        </span>
                        <Badge variant="outline" className="rounded-full text-[10px]">
                          {FLASHCARD_CATEGORY_LABELS[
                            card.category as FlashcardCategory
                          ] ?? card.category}
                        </Badge>
                      </div>
                      <p className="text-base font-black leading-7 text-foreground">
                        {card.meaningFa}
                      </p>
                    </div>

                    {/* Example Sentences List */}
                    <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pl-1">
                      {examples.map((ex, idx) => (
                        <div
                          key={idx}
                          className="space-y-1 rounded-2xl border border-border/70 bg-background/80 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p
                              dir="ltr"
                              className="text-left text-xs font-semibold leading-5 text-foreground"
                            >
                              {ex.sentence}
                            </p>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakText(ex.sentence, card.language);
                              }}
                              title="پخش تلفظ جمله"
                              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                            >
                              <Volume2 className="size-3" />
                            </button>
                          </div>
                          <p className="text-[11px] leading-5 text-muted-foreground">
                            {ex.translationFa}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
