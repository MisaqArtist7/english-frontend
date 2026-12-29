"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  StickyNote,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import type { PodcastItem } from "../types/podcast.types";

const CEFR_PERSIAN_LABELS: Record<CefrLevel, string> = {
  A1: "مبتدی",
  A2: "مقدماتی",
  B1: "متوسط",
  B2: "فوق متوسط",
  C1: "پیشرفته",
  C2: "تسلط کامل",
};

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

const WAVEFORM_HEIGHTS = [
  24, 38, 52, 30, 68, 46, 82, 58, 36, 74, 92, 62, 44, 78, 54, 88, 40, 64, 96,
  50, 72, 34, 60, 84, 48, 70, 90, 56, 42, 76, 64, 38, 80, 52, 66, 44, 86, 58,
  34, 72, 48, 62, 78, 40, 54, 68, 36, 50, 64, 42, 58, 32, 46, 28,
];

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "that",
  "with",
  "this",
  "from",
  "have",
  "will",
  "your",
  "about",
  "into",
  "there",
  "their",
  "they",
  "what",
  "when",
  "where",
  "which",
  "today",
  "here",
  "very",
  "some",
  "more",
  "also",
  "und",
  "der",
  "die",
  "das",
  "ein",
  "eine",
  "einen",
  "mit",
  "für",
  "auf",
  "ich",
  "wir",
  "sie",
  "ist",
  "sind",
  "oder",
  "aber",
  "nicht",
  "heute",
  "bitte",
]);

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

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

interface TranscriptSegment {
  id: number;
  timeSeconds: number;
  speaker: string;
  text: string;
}

function parseTranscriptSegments(
  transcription: string,
  totalSeconds: number,
): TranscriptSegment[] {
  const rawLines = transcription
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const chunks =
    rawLines.length > 1
      ? rawLines
      : transcription
          .split(/(?<=[.!?])\s+/)
          .map((s) => s.trim())
          .filter(Boolean);

  const safeChunks = chunks.length > 0 ? chunks : [transcription];
  const step = totalSeconds / Math.max(1, safeChunks.length);

  return safeChunks.map((chunk, index) => {
    const timeMatch = chunk.match(/^\[?(\d{1,2}):(\d{2})\]?\s*[-•:]?\s*(.*)$/);
    if (timeMatch) {
      const mins = Number(timeMatch[1]);
      const secs = Number(timeMatch[2]);
      return {
        id: index,
        timeSeconds: mins * 60 + secs,
        speaker: "Narrator",
        text: timeMatch[3] || chunk,
      };
    }

    return {
      id: index,
      timeSeconds: Math.floor(index * step),
      speaker: "Narrator",
      text: chunk,
    };
  });
}

function extractKeyVocabulary(transcription: string): string[] {
  const words = transcription
    .replace(/[^a-zA-ZäöüÄÖÜß\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 5 && !STOP_WORDS.has(w));

  const seen = new Set<string>();
  const result: string[] = [];
  for (const word of words) {
    if (!seen.has(word)) {
      seen.add(word);
      result.push(word);
    }
    if (result.length >= 10) break;
  }
  return result;
}

type ContentTab = "transcript" | "vocabulary" | "notes";

interface PodcastEpisodeViewProps {
  podcast: PodcastItem;
  relatedPodcasts: PodcastItem[];
}

export function PodcastEpisodeView({
  podcast,
  relatedPodcasts,
}: PodcastEpisodeViewProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const fallbackDuration = (podcast.durationMinutes ?? 8) * 60;
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(fallbackDuration);
  const [isMuted, setIsMuted] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1); // 1.0x
  const [isBookmarked, setIsBookmarked] = useState(false);

  const [activeTab, setActiveTab] = useState<ContentTab>("transcript");
  const [hideTranscript, setHideTranscript] = useState(false);
  const [savedWords, setSavedWords] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  // Quick listening quiz state
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);

  const speed = SPEED_OPTIONS[speedIndex];
  const storagePrefix = `vocalin:podcast:${podcast.slug}`;

  // Hydrate persisted bookmark, notes, and saved vocabulary after mount
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedBookmark = localStorage.getItem(`${storagePrefix}:bookmark`);
        if (savedBookmark === "1") setIsBookmarked(true);

        const savedNotes = localStorage.getItem(`${storagePrefix}:notes`);
        if (savedNotes) setNotes(savedNotes);

        const storedWords = localStorage.getItem(`${storagePrefix}:words`);
        if (storedWords) {
          const parsed = JSON.parse(storedWords);
          if (Array.isArray(parsed)) setSavedWords(parsed);
        }
      } catch {
        // Ignore storage errors in private mode
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [storagePrefix]);

  const segments = useMemo(
    () => parseTranscriptSegments(podcast.transcription, duration),
    [podcast.transcription, duration],
  );

  const keyVocabulary = useMemo(
    () => extractKeyVocabulary(podcast.transcription),
    [podcast.transcription],
  );

  const activeSegmentIndex = useMemo(() => {
    let active = 0;
    for (let i = 0; i < segments.length; i++) {
      if (currentTime >= segments[i].timeSeconds) {
        active = i;
      }
    }
    return active;
  }, [segments, currentTime]);

  const quizQuestion = useMemo(() => {
    if (keyVocabulary.length < 3 || segments.length === 0) return null;
    const targetWord = keyVocabulary[0];
    const matchingSegment =
      segments.find((s) =>
        s.text.toLowerCase().includes(targetWord.toLowerCase()),
      ) ?? segments[0];

    const regex = new RegExp(`\\b${targetWord}\\b`, "i");
    const maskedSentence = matchingSegment.text.replace(regex, "________");
    const options = keyVocabulary.slice(0, 4);

    return {
      sentence: maskedSentence,
      correct: targetWord,
      options,
    };
  }, [keyVocabulary, segments]);

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  function seekTo(seconds: number) {
    const audio = audioRef.current;
    const clamped = Math.max(0, Math.min(duration, seconds));
    setCurrentTime(clamped);
    if (audio) {
      audio.currentTime = clamped;
    }
  }

  function skipBy(delta: number) {
    seekTo(currentTime + delta);
  }

  function cycleSpeed() {
    const nextIdx = (speedIndex + 1) % SPEED_OPTIONS.length;
    setSpeedIndex(nextIdx);
    if (audioRef.current) {
      audioRef.current.playbackRate = SPEED_OPTIONS[nextIdx];
    }
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
  }

  function toggleBookmark() {
    const next = !isBookmarked;
    setIsBookmarked(next);
    try {
      localStorage.setItem(`${storagePrefix}:bookmark`, next ? "1" : "0");
    } catch {
      // Ignore storage errors
    }
  }

  function toggleSaveWord(word: string) {
    setSavedWords((prev) => {
      const next = prev.includes(word)
        ? prev.filter((w) => w !== word)
        : [...prev, word];
      try {
        localStorage.setItem(`${storagePrefix}:words`, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleNotesChange(value: string) {
    setNotes(value);
    try {
      localStorage.setItem(`${storagePrefix}:notes`, value);
    } catch {
      // Ignore storage errors
    }
  }

  function insertCurrentTimestamp() {
    const stamp = `[${formatTime(currentTime)}] `;
    const next = notes ? `${notes}\n${stamp}` : stamp;
    handleNotesChange(next);
  }

  function speakWord(word: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = podcast.language === "german" ? "de-DE" : "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function handleDownloadTranscript() {
    const content = `${podcast.title}\nLanguage: ${podcast.language.toUpperCase()} | Level: ${podcast.level}\n\n${podcast.transcription}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${podcast.slug}-transcript.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Hidden Real HTML5 Audio Engine */}
      <audio
        ref={audioRef}
        src={podcast.audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      {/* Breadcrumbs & Back Bar */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Button
          variant="outline"
          size="sm"
          render={<Link href="/podcasts" />}
          className="h-8 gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold shadow-2xs"
        >
          <ArrowRight className="size-3.5" />
          بازگشت به پادکست‌ها
        </Button>

        <nav
          aria-label="مسیر صفحه"
          className="flex flex-wrap items-center gap-1.5 text-muted-foreground"
        >
          <Link href="/podcasts" className="hover:text-primary">
            پادکست‌ها
          </Link>
          <span>/</span>
          <span>{LANGUAGE_LABELS[podcast.language]}</span>
          <span>/</span>
          <span className="font-bold text-foreground">{podcast.title}</span>
        </nav>
      </div>

      {/* Hero Episode & Audio Player Card */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-l from-primary/10 via-primary/5 to-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          {/* Episode Cover */}
          <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-primary/25 via-primary/10 to-muted shadow-md sm:h-52 sm:w-52">
            {podcast.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={podcast.coverImageUrl}
                alt={podcast.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-primary/75">
                <Headphones className="size-12" />
                {podcast.episodeNumber !== null && (
                  <span className="font-mono text-xs font-bold">
                    EPISODE #{podcast.episodeNumber}
                  </span>
                )}
              </div>
            )}

            <span className="absolute top-3 right-3 rounded-full bg-primary px-2.5 py-0.5 font-mono text-xs font-bold text-primary-foreground shadow-sm">
              {podcast.level}
            </span>
          </div>

          {/* Info & Player */}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
            <div className="space-y-2.5">
              {/* Meta Tags Row */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-3 py-1 font-semibold text-primary">
                  <span className="font-mono font-bold">{podcast.level}</span>
                  <span>•</span>
                  <span>{CEFR_PERSIAN_LABELS[podcast.level]}</span>
                </span>

                <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                  <LanguageFlag language={podcast.language} />
                  {LANGUAGE_LABELS[podcast.language]}
                </span>

                {podcast.durationMinutes !== null && (
                  <>
                    <span>•</span>
                    <span>{podcast.durationMinutes} دقیقه</span>
                  </>
                )}

                {podcast.episodeNumber !== null && (
                  <>
                    <span>•</span>
                    <span>اپیزود #{podcast.episodeNumber}</span>
                  </>
                )}
              </div>

              <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                {podcast.title}
              </h1>

              {podcast.description && (
                <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                  {podcast.description}
                </p>
              )}
            </div>

            {/* Interactive Waveform Audio Player Bar */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm">
              {/* Play / Pause + Skip */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "توقف پخش" : "پخش اپیزود"}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/30 transition-transform hover:scale-105 active:scale-95"
                >
                  {isPlaying ? (
                    <Pause className="size-5 fill-current" />
                  ) : (
                    <Play className="size-5 fill-current" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => skipBy(-10)}
                  title="۱۰ ثانیه عقب"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <RotateCcw className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => skipBy(10)}
                  title="۱۰ ثانیه جلو"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <RotateCw className="size-4" />
                </button>
              </div>

              {/* Elapsed / Total Time */}
              <span
                dir="ltr"
                className="shrink-0 font-mono text-xs font-semibold tabular-nums text-foreground"
              >
                {formatTime(currentTime)}{" "}
                <span className="text-muted-foreground">
                  / {formatTime(duration)}
                </span>
              </span>

              {/* Clickable Waveform Scrubber */}
              <div
                dir="ltr"
                role="slider"
                aria-label="نوار پیشرفت صوت"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                tabIndex={0}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(
                    0,
                    Math.min(1, (e.clientX - rect.left) / rect.width),
                  );
                  seekTo(ratio * duration);
                }}
                className="relative flex h-10 min-w-[160px] flex-1 cursor-pointer items-center gap-[3px] px-1 select-none"
              >
                {WAVEFORM_HEIGHTS.map((height, idx) => {
                  const barRatio = idx / (WAVEFORM_HEIGHTS.length - 1);
                  const played = barRatio <= progressRatio;
                  return (
                    <span
                      key={idx}
                      style={{ height: `${Math.max(18, height * 0.36)}px` }}
                      className={cn(
                        "flex-1 rounded-full transition-colors",
                        played ? "bg-primary" : "bg-muted-foreground/25",
                      )}
                    />
                  );
                })}

                {/* Scrubber Dot */}
                <span
                  style={{ left: `${progressRatio * 100}%` }}
                  className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary shadow-sm"
                />
              </div>

              {/* Right Controls: Volume, Speed, Bookmark, Download */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  title={isMuted ? "وصل صدا" : "بی‌صدا"}
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {isMuted ? (
                    <VolumeX className="size-4" />
                  ) : (
                    <Volume2 className="size-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={cycleSpeed}
                  title="تغییر سرعت پخش"
                  className="h-8 rounded-full border border-border bg-muted/40 px-2.5 font-mono text-xs font-bold text-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {speed.toFixed(speed % 1 === 0 ? 1 : 2)}x
                </button>

                <button
                  type="button"
                  onClick={toggleBookmark}
                  title={isBookmarked ? "حذف از نشان‌شده‌ها" : "نشان کردن اپیزود"}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full transition-colors hover:bg-muted",
                    isBookmarked
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Bookmark
                    className={cn("size-4", isBookmarked && "fill-current")}
                  />
                </button>

                <a
                  href={podcast.audioUrl}
                  download
                  target="_blank"
                  rel="noreferrer"
                  title="دانلود فایل صوتی"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Download className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Content Area */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column (~66%): Transcript & Vocabulary */}
        <div className="rounded-3xl border border-border bg-card shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 pt-5 pb-0">
            <div className="space-y-3">
              <h2 className="text-lg font-extrabold text-foreground">
                متن و واژگان اپیزود
              </h2>

              <div className="flex items-center gap-5">
                {(
                  [
                    {
                      id: "transcript",
                      label: "متن اپیزود",
                      icon: FileText,
                    },
                    {
                      id: "vocabulary",
                      label: `واژگان کلیدی (${keyVocabulary.length})`,
                      icon: BookOpen,
                    },
                    {
                      id: "notes",
                      label: "یادداشت‌های من",
                      icon: StickyNote,
                    },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 border-b-2 pb-3 text-xs font-bold transition-colors sm:text-sm",
                        active
                          ? "border-primary text-primary"
                          : "border-transparent text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Icon className="size-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeTab === "transcript" && (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setHideTranscript((prev) => !prev)}
                className="mb-3 gap-1.5 rounded-full"
              >
                {hideTranscript ? (
                  <>
                    <Eye className="size-3.5" />
                    نمایش متن
                  </>
                ) : (
                  <>
                    <EyeOff className="size-3.5" />
                    مخفی‌سازی (تست شنیداری)
                  </>
                )}
              </Button>
            )}
          </div>

          <div className="p-6">
            {activeTab === "transcript" && (
              <div className="space-y-4">
                <div
                  dir="ltr"
                  className={cn(
                    "max-h-[430px] space-y-2.5 overflow-y-auto pr-1 text-left transition-all",
                    hideTranscript && "blur-md select-none",
                  )}
                >
                  {segments.map((seg, idx) => {
                    const isCurrent = idx === activeSegmentIndex;
                    return (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={() => {
                          seekTo(seg.timeSeconds);
                          if (!isPlaying) togglePlay();
                        }}
                        className={cn(
                          "block w-full rounded-2xl border-l-4 px-4 py-3 text-left transition-all",
                          isCurrent
                            ? "border-primary bg-primary/8 shadow-2xs"
                            : "border-transparent hover:bg-muted/50",
                        )}
                      >
                        <div className="mb-1 flex items-center gap-2 text-xs">
                          <span
                            className={cn(
                              "size-2 rounded-full",
                              isCurrent
                                ? "bg-primary"
                                : "bg-muted-foreground/30",
                            )}
                          />
                          <span
                            className={cn(
                              "font-mono font-bold",
                              isCurrent
                                ? "text-primary"
                                : "text-muted-foreground",
                            )}
                          >
                            {formatTime(seg.timeSeconds)}
                          </span>
                          <span className="text-muted-foreground">•</span>
                          <span
                            className={cn(
                              "font-semibold",
                              isCurrent
                                ? "text-primary"
                                : "text-muted-foreground",
                            )}
                          >
                            {seg.speaker}
                          </span>
                        </div>
                        <p className="text-sm leading-7 text-foreground">
                          {seg.text}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Key Vocabulary Footer Strip */}
                {keyVocabulary.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border/80 bg-muted/35 px-4 py-3 text-xs">
                    <span className="font-bold text-foreground">
                      واژگان کلیدی:
                    </span>
                    <div
                      dir="ltr"
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {keyVocabulary.slice(0, 6).map((word) => (
                        <button
                          key={word}
                          type="button"
                          onClick={() => speakWord(word)}
                          title="کلیک برای شنیدن تلفظ"
                          className="rounded-full border border-primary/20 bg-primary/8 px-2.5 py-0.5 font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
                        >
                          {word}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "vocabulary" && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  روی هر واژه کلیک کنید تا تلفظ طبیعی آن پخش شود، یا آن را در
                  لیست مرور خود ذخیره کنید.
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {keyVocabulary.map((word) => {
                    const saved = savedWords.includes(word);
                    return (
                      <div
                        key={word}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/25 px-4 py-3"
                      >
                        <button
                          type="button"
                          onClick={() => speakWord(word)}
                          className="flex items-center gap-2 text-left"
                        >
                          <span className="flex size-8 items-center justify-center rounded-full bg-primary/12 text-primary">
                            <Volume2 className="size-4" />
                          </span>
                          <span
                            dir="ltr"
                            className="font-mono text-sm font-bold text-foreground"
                          >
                            {word}
                          </span>
                        </button>

                        <Button
                          type="button"
                          size="xs"
                          variant={saved ? "default" : "outline"}
                          onClick={() => toggleSaveWord(word)}
                          className="rounded-full"
                        >
                          {saved ? "ذخیره‌شده" : "ذخیره"}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "notes" && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-muted-foreground">
                    یادداشت‌های شما به‌صورت خودکار روی مرورگر ذخیره می‌شوند.
                  </p>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={insertCurrentTimestamp}
                    className="rounded-full font-mono"
                  >
                    + درج زمان فعلی ({formatTime(currentTime)})
                  </Button>
                </div>
                <textarea
                  rows={8}
                  value={notes}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  placeholder="نکات گرامری، اصطلاحات جدید یا ترجمه جملات این اپیزود را اینجا بنویسید..."
                  className="w-full rounded-2xl border border-input bg-background p-4 text-sm leading-7 outline-none focus:border-primary"
                />
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column (~34%): Overview & Resources + Related Episodes */}
        <aside className="space-y-6 lg:col-span-4">
          {/* Card 1: Episode Overview & Resources */}
          <div className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
            <h2 className="text-base font-extrabold text-foreground">
              خلاصه و منابع اپیزود
            </h2>

            <div className="space-y-2 text-xs leading-6 text-muted-foreground">
              <p>
                <span className="font-bold text-foreground">سطح:</span>{" "}
                <span className="font-mono">{podcast.level}</span> (
                {CEFR_PERSIAN_LABELS[podcast.level]}) •{" "}
                <span className="font-bold text-foreground">زبان:</span>{" "}
                {LANGUAGE_LABELS[podcast.language]}
                {podcast.durationMinutes !== null && (
                  <>
                    {" "}
                    • <span className="font-bold text-foreground">مدت:</span>{" "}
                    {podcast.durationMinutes} دقیقه
                  </>
                )}
              </p>
              <p>
                واژگان کاربردی، تلفظ طبیعی و درک شنیداری این اپیزود را با
                پلیر تعاملی و آزمون کوتاه تمرین کنید.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setShowQuiz((prev) => !prev);
                  setQuizAnswer(null);
                }}
                className="flex-1 gap-1.5 rounded-xl"
              >
                <CheckCircle2 className="size-4" />
                آزمون کوتاه اپیزود
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDownloadTranscript}
                className="flex-1 gap-1.5 rounded-xl"
              >
                <Download className="size-4" />
                دانلود متن اپیزود
              </Button>
            </div>

            {/* Inline Quick Listening Quiz */}
            {showQuiz && quizQuestion && (
              <div className="space-y-3 rounded-2xl border border-primary/25 bg-primary/5 p-4">
                <p className="text-xs font-bold text-primary">
                  جای خالی را با کلمه درست از اپیزود پر کنید:
                </p>
                <p
                  dir="ltr"
                  className="text-left text-xs leading-6 text-foreground"
                >
                  {quizQuestion.sentence}
                </p>
                <div dir="ltr" className="grid grid-cols-2 gap-2">
                  {quizQuestion.options.map((opt) => {
                    const selected = quizAnswer === opt;
                    const isCorrect = opt === quizQuestion.correct;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setQuizAnswer(opt)}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-xs font-semibold transition-all",
                          quizAnswer === null
                            ? "border-border bg-card hover:border-primary"
                            : isCorrect
                              ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : selected
                                ? "border-destructive bg-destructive/15 text-destructive"
                                : "border-border bg-card opacity-50",
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizAnswer !== null && (
                  <p className="text-xs font-semibold">
                    {quizAnswer === quizQuestion.correct
                      ? "آفرین! پاسخ کاملاً درست است."
                      : `پاسخ درست: ${quizQuestion.correct}`}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Card 2: Related Episodes */}
          {relatedPodcasts.length > 0 && (
            <div className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-base font-extrabold text-foreground">
                اپیزودهای مرتبط
              </h2>

              <div className="space-y-3">
                {relatedPodcasts.map((item) => (
                  <Link
                    key={item.id}
                    href={`/podcasts/${item.slug}`}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/20 p-2.5 transition-all hover:border-primary/40 hover:bg-card hover:shadow-xs"
                  >
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 to-muted">
                      {item.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.coverImageUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-primary/70">
                          <Headphones className="size-6" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="line-clamp-1 text-sm font-bold text-foreground group-hover:text-primary">
                        {item.title}
                      </p>
                      <p className="line-clamp-1 text-[11px] text-muted-foreground">
                        {item.description || item.transcription}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        {item.durationMinutes !== null && (
                          <span className="inline-flex items-center gap-1">
                            <Headphones className="size-3 text-primary/80" />
                            {item.durationMinutes} دقیقه
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <LanguageFlag language={item.language} />
                          {LANGUAGE_LABELS[item.language]}
                        </span>
                      </div>
                    </div>

                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xs transition-transform group-hover:scale-105">
                      <Play className="size-3.5 fill-current" />
                    </span>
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
