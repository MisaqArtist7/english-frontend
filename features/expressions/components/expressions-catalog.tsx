"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  Check,
  Copy,
  Eye,
  EyeOff,
  Globe,
  LayoutGrid,
  Quote,
  RotateCcw,
  Search,
  Sparkles,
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
  EXPRESSION_CATEGORY_LABELS,
  type ExpressionCategory,
  type ExpressionItem,
  type ExpressionType,
} from "../types/expression.types";

const CATEGORIES = Object.keys(
  EXPRESSION_CATEGORY_LABELS,
) as ExpressionCategory[];

interface ExpressionsCatalogProps {
  type: ExpressionType;
  items: ExpressionItem[];
  isMock: boolean;
}

export function ExpressionsCatalog({
  type,
  items,
  isMock,
}: ExpressionsCatalogProps) {
  const isIdiom = type === "idiom";
  const storageKey = `vocalin:saved-expressions:${type}`;

  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");
  const [category, setCategory] = useState<"all" | ExpressionCategory>("all");
  const [onlySaved, setOnlySaved] = useState(false);

  const [practiceMode, setPracticeMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<number[]>([]);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSavedIds(parsed);
        }
      } catch {
        // Ignore storage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [storageKey]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (language !== "all" && item.language !== language) return false;
      if (level !== "all" && item.level !== level) return false;
      if (category !== "all" && item.category !== category) return false;
      if (onlySaved && !savedIds.includes(item.id)) return false;
      if (!q) return true;
      return (
        item.phrase.toLowerCase().includes(q) ||
        item.meaningFa.toLowerCase().includes(q) ||
        (item.literalMeaningFa ?? "").toLowerCase().includes(q) ||
        item.exampleSentence.toLowerCase().includes(q)
      );
    });
  }, [items, language, level, category, onlySaved, savedIds, query]);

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
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleCopy(item: ExpressionItem) {
    const text = `${item.phrase}\n${item.meaningFa}\nExample: ${item.exampleSentence}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId((curr) => (curr === item.id ? null : curr)), 1500);
  }

  function toggleReveal(id: number) {
    setRevealedIds((prev) =>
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
      {/* Hero Banner */}
      {!isIdiom ? (
        <div>
          <section className="overflow-hidden rounded-3xl border border-border/80 bg-muted/40 shadow-sm">
            <div className="relative h-[200px] w-full overflow-hidden sm:h-[300px] md:h-[380px] lg:h-[440px]">
              <Image
                src="/images/banners/proverbs-section.webp"
                alt="بنر ضرب‌المثل‌های پرکاربرد انگلیسی و آلمانی"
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

          <div className="relative z-10 mx-auto -mt-3 flex w-[90%] flex-col gap-4 rounded-2xl border border-border/80 bg-card px-5 py-4 shadow-xs lg:flex-row lg:items-center lg:justify-between lg:px-6">
            <div className="space-y-1">
              <h1 className="flex items-center gap-2 text-lg font-black text-foreground sm:text-xl">
                <Quote className="size-5 text-primary" />
                ضرب‌المثل‌های پرکاربرد انگلیسی و آلمانی
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                همراه با معادل فارسی دقیق، تلفظ صوتی و مثال واقعی در جمله.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجو در ضرب‌المثل‌ها..."
                  className="h-10 rounded-full pr-10 text-xs sm:text-sm"
                />
              </div>

              <Button
                type="button"
                size="sm"
                variant={practiceMode ? "default" : "outline"}
                onClick={() => {
                  setPracticeMode((prev) => !prev);
                  setRevealedIds([]);
                }}
                className="h-10 gap-1.5 rounded-full"
              >
                {practiceMode ? (
                  <>
                    <Eye className="size-4" />
                    خروج از تمرین
                  </>
                ) : (
                  <>
                    <EyeOff className="size-4" />
                    حالت تمرین
                  </>
                )}
              </Button>

              <Button
                size="sm"
                variant="outline"
                render={<Link href="/idioms" />}
                className="h-10 gap-1.5 rounded-full"
              >
                <Sparkles className="size-3.5" />
                اصطلاحات و عبارات (Chunks)
              </Button>
            </div>
          </div>
        </div>
      ) : (
      <section className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-l from-primary/14 via-primary/6 to-card px-6 py-8 shadow-sm sm:px-10 sm:py-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -left-16 size-64 rounded-full bg-primary/15 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/85 px-3.5 py-1.5 text-xs font-semibold text-primary">
              {isIdiom ? (
                <Sparkles className="size-3.5" />
              ) : (
                <Quote className="size-3.5" />
              )}
              <span>
                {isIdiom
                  ? "اصطلاحات و عبارات آماده مکالمه (Idioms & Chunks)"
                  : "ضرب‌المثل‌های پرکاربرد با معادل فارسی"}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                {isIdiom ? (
                  <>
                    اصطلاحات و عبارات پرکاربرد{" "}
                    <span className="text-primary">(Idioms &amp; Chunks)</span>
                  </>
                ) : (
                  <>
                    ضرب‌المثل‌های پرکاربرد{" "}
                    <span className="text-primary">انگلیسی و آلمانی</span>
                  </>
                )}
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
                {isIdiom
                  ? "مثل یک بومی‌زبان صحبت کنید! اصطلاحات مجازی و عبارات آماده مکالمه (Chunks) همراه با تلفظ صوتی، معنی فارسی و مثال واقعی."
                  : "زیباترین ضرب‌المثل‌های زبان انگلیسی و آلمانی همراه با معادل فارسی دقیق، تلفظ صوتی و کاربرد در مکالمه."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isIdiom
                      ? "جستجو در اصطلاحات یا معنی فارسی..."
                      : "جستجو در ضرب‌المثل‌ها یا معادل فارسی..."
                  }
                  className="h-11 rounded-full border-border/80 bg-background/90 pr-10 text-sm"
                />
              </div>

              <Button
                type="button"
                variant={practiceMode ? "default" : "outline"}
                onClick={() => {
                  setPracticeMode((prev) => !prev);
                  setRevealedIds([]);
                }}
                className="h-11 gap-2 rounded-full"
              >
                {practiceMode ? (
                  <>
                    <Eye className="size-4" />
                    خروج از حالت تمرین
                  </>
                ) : (
                  <>
                    <EyeOff className="size-4" />
                    حالت تمرین (مخفی کردن معنی)
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Quick Switch between Idioms & Proverbs */}
          <div className="flex shrink-0 flex-row gap-2 lg:flex-col">
            <Button
              size="sm"
              variant={isIdiom ? "default" : "outline"}
              render={<Link href="/idioms" />}
              className="gap-1.5 rounded-full"
            >
              <Sparkles className="size-3.5" />
              اصطلاحات و عبارات (Idioms &amp; Chunks)
            </Button>
            <Button
              size="sm"
              variant={!isIdiom ? "default" : "outline"}
              render={<Link href="/proverbs" />}
              className="gap-1.5 rounded-full"
            >
              <Quote className="size-3.5" />
              ضرب‌المثل‌ها (Proverbs)
            </Button>
          </div>
        </div>
      </section>
      )}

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
              {EXPRESSION_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {isMock && (
        <div className="rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه نمایش داده می‌شوند (پس از اجرای مایگریشن روی دیتابیس،
          موارد ثبت‌شده از پنل ادمین نمایش داده می‌شوند).
        </div>
      )}

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <p className="text-base font-bold">موردی با این فیلتر پیدا نشد</p>
          <Button
            size="sm"
            variant="outline"
            onClick={resetFilters}
            className="gap-1.5 rounded-full"
          >
            <RotateCcw className="size-3.5" />
            پاک کردن فیلترها
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const isHidden = practiceMode && !revealedIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-border/80 bg-card p-5 shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
              >
                {/* Header */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className="rounded-full font-mono text-[11px]">
                        {item.level}
                      </Badge>
                      <Badge variant="secondary" className="rounded-full text-[11px]">
                        {LANGUAGE_LABELS[item.language]}
                      </Badge>
                      <Badge variant="outline" className="rounded-full text-[11px]">
                        {EXPRESSION_CATEGORY_LABELS[
                          item.category as ExpressionCategory
                        ] ?? item.category}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakText(item.phrase, item.language)}
                        title="پخش تلفظ صوتی"
                        className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                      >
                        <Volume2 className="size-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        title="کپی کردن"
                        className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {copiedId === item.id ? (
                          <Check className="size-4 text-success" />
                        ) : (
                          <Copy className="size-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSave(item.id)}
                        title={isSaved ? "حذف از ذخیره‌شده‌ها" : "ذخیره برای مرور"}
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
                  </div>

                  {/* Main Phrase */}
                  <h2
                    dir="ltr"
                    className="text-left text-xl font-black tracking-tight text-foreground"
                  >
                    {item.phrase}
                  </h2>

                  {/* Meaning (click to reveal in practice mode) */}
                  <div
                    onClick={() => practiceMode && toggleReveal(item.id)}
                    className={cn(
                      "space-y-2 rounded-2xl border border-primary/15 bg-primary/5 p-3.5 transition-all",
                      practiceMode && "cursor-pointer",
                    )}
                  >
                    {isHidden ? (
                      <p className="py-1 text-center text-xs font-semibold text-primary">
                        برای دیدن معنی و معادل فارسی کلیک کنید...
                      </p>
                    ) : (
                      <>
                        <p className="text-sm font-bold leading-7 text-foreground">
                          {item.meaningFa}
                        </p>
                        {item.literalMeaningFa && (
                          <p className="text-xs font-medium text-primary">
                            {item.literalMeaningFa}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Example Sentence */}
                <div className="space-y-1.5 rounded-2xl border border-border/80 bg-muted/30 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      dir="ltr"
                      className="text-left text-xs font-medium leading-6 text-foreground sm:text-sm"
                    >
                      &ldquo;{item.exampleSentence}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(item.exampleSentence, item.language)
                      }
                      title="شنیدن تلفظ مثال"
                      className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-primary"
                    >
                      <Volume2 className="size-3.5" />
                    </button>
                  </div>
                  {item.exampleMeaningFa && !isHidden && (
                    <p className="text-xs leading-6 text-muted-foreground">
                      {item.exampleMeaningFa}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
