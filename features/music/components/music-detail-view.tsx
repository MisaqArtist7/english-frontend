"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Disc3,
  Download,
  Gamepad2,
  Globe,
  Languages,
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommentsSection } from "@/features/comments";
import { cn } from "@/lib/utils";
import { LANGUAGE_LABELS } from "@/types/common";
import {
  SONG_GENRE_LABELS,
  type SongGenre,
  type SongItem,
} from "../types/song.types";

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

const WAVEFORM_HEIGHTS = [
  24, 42, 60, 34, 72, 50, 88, 62, 40, 76, 94, 58, 44, 80, 52, 86, 38, 66, 92,
  48, 70, 36, 62, 84, 50, 74, 88, 54, 42, 78, 60, 38, 82, 52, 68, 46, 84, 56,
  36, 70, 48, 60, 76, 40, 54, 66, 36, 48, 62, 40, 52, 32,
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
  "when",
  "into",
  "they",
  "what",
  "where",
  "und",
  "der",
  "die",
  "das",
  "ein",
  "eine",
  "mit",
  "für",
  "auf",
  "wir",
  "uns",
  "sind",
]);

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface LyricLine {
  id: number;
  timeSeconds: number;
  text: string;
  translationFa: string | null;
}

function parseBilingualLyrics(
  lyrics: string,
  translationFa: string | null,
  totalSeconds: number,
): LyricLine[] {
  const rawLines = lyrics
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  const transLines = (translationFa ?? "")
    .split(/\n+/)
    .map((l) => l.trim());

  const step = totalSeconds / Math.max(1, rawLines.length);

  return rawLines.map((line, index) => {
    const timeMatch = line.match(/^\[?(\d{1,2}):(\d{2})\]?\s*[-•:]?\s*(.*)$/);
    const timeSeconds = timeMatch
      ? Number(timeMatch[1]) * 60 + Number(timeMatch[2])
      : Math.floor(index * step);
    const body = timeMatch ? timeMatch[3] : line;

    // Also allow inline "English | فارسی" format
    const [inlineText, inlineTrans] = body.split("|").map((s) => s.trim());

    return {
      id: index,
      timeSeconds,
      text: inlineText || body,
      translationFa: inlineTrans || transLines[index] || null,
    };
  });
}

function extractKeyWords(lyrics: string): string[] {
  const words = lyrics
    .replace(/\[\d{1,2}:\d{2}\]/g, " ")
    .replace(/[^a-zA-ZäöüÄÖÜß\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 5 && !STOP_WORDS.has(w));

  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of words) {
    if (!seen.has(w)) {
      seen.add(w);
      out.push(w);
    }
    if (out.length >= 10) break;
  }
  return out;
}

type MusicTab = "lyrics" | "game" | "vocabulary";

export function MusicDetailView({
  song,
  relatedSongs,
}: {
  song: SongItem;
  relatedSongs: SongItem[];
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fallbackDuration = (song.durationMinutes ?? 4) * 60;

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(fallbackDuration);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1);

  const [activeTab, setActiveTab] = useState<MusicTab>("lyrics");
  const [showTranslation, setShowTranslation] = useState(true);

  // Fill-in-the-blank lyrics game state
  const [gameAnswers, setGameAnswers] = useState<Record<number, string>>({});

  const speed = SPEED_OPTIONS[speedIndex];
  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const lines = useMemo(
    () => parseBilingualLyrics(song.lyrics, song.translationFa, duration),
    [song.lyrics, song.translationFa, duration],
  );

  const keyWords = useMemo(() => extractKeyWords(song.lyrics), [song.lyrics]);

  const activeLineIndex = useMemo(() => {
    let idx = 0;
    for (let i = 0; i < lines.length; i++) {
      if (currentTime >= lines[i].timeSeconds) idx = i;
    }
    return idx;
  }, [lines, currentTime]);

  // Build up to 4 fill-in-the-blank items from the lyrics
  const gameItems = useMemo(() => {
    const picked: {
      id: number;
      masked: string;
      answer: string;
      options: string[];
      timeSeconds: number;
    }[] = [];

    for (const line of lines) {
      if (picked.length >= 4) break;
      const target = keyWords.find(
        (w) =>
          !picked.some((p) => p.answer === w) &&
          new RegExp(`\\b${w}\\b`, "i").test(line.text),
      );
      if (!target) continue;

      const distractors = keyWords.filter((w) => w !== target).slice(0, 3);
      if (distractors.length < 2) continue;

      const options = [target, ...distractors].sort((a, b) =>
        a.localeCompare(b),
      );
      picked.push({
        id: line.id,
        masked: line.text.replace(new RegExp(`\\b${target}\\b`, "i"), "______"),
        answer: target,
        options,
        timeSeconds: line.timeSeconds,
      });
    }
    return picked;
  }, [lines, keyWords]);

  const correctCount = useMemo(
    () =>
      gameItems.filter(
        (item) => gameAnswers[item.id]?.toLowerCase() === item.answer,
      ).length,
    [gameItems, gameAnswers],
  );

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
    const clamped = Math.max(0, Math.min(duration, seconds));
    setCurrentTime(clamped);
    if (audioRef.current) audioRef.current.currentTime = clamped;
  }

  function cycleSpeed() {
    const nextIdx = (speedIndex + 1) % SPEED_OPTIONS.length;
    setSpeedIndex(nextIdx);
    if (audioRef.current) audioRef.current.playbackRate = SPEED_OPTIONS[nextIdx];
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
  }

  function toggleLoop() {
    const next = !isLooping;
    setIsLooping(next);
    if (audioRef.current) audioRef.current.loop = next;
  }

  function speakWord(word: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = song.language === "german" ? "de-DE" : "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="space-y-8">
      <audio
        ref={audioRef}
        src={song.audioUrl}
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

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Button
          variant="outline"
          size="sm"
          render={<Link href="/music" />}
          className="h-8 gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold"
        >
          <ArrowRight className="size-3.5" />
          بازگشت به موسیقی‌ها
        </Button>

        <nav className="flex flex-wrap items-center gap-1.5 text-muted-foreground">
          <Link href="/music" className="hover:text-primary">
            موسیقی
          </Link>
          <span>/</span>
          <span>{song.artist}</span>
          <span>/</span>
          <span className="font-bold text-foreground">{song.title}</span>
        </nav>
      </div>

      {/* Hero Song + Interactive Player */}
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-l from-primary/10 via-primary/5 to-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          {/* Album Cover */}
          <div className="relative h-48 w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-primary/25 via-primary/10 to-muted shadow-md sm:h-52 sm:w-52">
            {song.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={song.coverImageUrl}
                alt={song.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-primary">
                <Disc3
                  className={cn(
                    "size-16",
                    isPlaying && "animate-spin [animation-duration:6s]",
                  )}
                />
              </div>
            )}
            <span className="absolute top-3 right-3 rounded-full bg-primary px-2.5 py-0.5 font-mono text-xs font-bold text-primary-foreground shadow-sm">
              {song.level}
            </span>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="secondary" className="gap-1 rounded-full">
                  <Globe className="size-3 text-primary" />
                  {LANGUAGE_LABELS[song.language]}
                </Badge>
                <Badge variant="outline" className="rounded-full font-mono">
                  سطح {song.level}
                </Badge>
                <Badge variant="outline" className="rounded-full">
                  {SONG_GENRE_LABELS[song.genre as SongGenre] ?? song.genre}
                </Badge>
              </div>

              <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                {song.title}
              </h1>
              <p className="text-sm font-bold text-primary">{song.artist}</p>
              {song.description && (
                <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
                  {song.description}
                </p>
              )}
            </div>

            {/* Waveform Player */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "توقف" : "پخش"}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/30 transition-transform hover:scale-105"
                >
                  {isPlaying ? (
                    <Pause className="size-5 fill-current" />
                  ) : (
                    <Play className="size-5 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => seekTo(currentTime - 5)}
                  title="۵ ثانیه عقب"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <RotateCcw className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => seekTo(currentTime + 5)}
                  title="۵ ثانیه جلو"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <RotateCw className="size-4" />
                </button>
              </div>

              <span
                dir="ltr"
                className="shrink-0 font-mono text-xs font-semibold tabular-nums"
              >
                {formatTime(currentTime)}{" "}
                <span className="text-muted-foreground">
                  / {formatTime(duration)}
                </span>
              </span>

              <div
                dir="ltr"
                role="slider"
                aria-label="نوار پیشرفت آهنگ"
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
                className="relative flex h-10 min-w-[150px] flex-1 cursor-pointer items-center gap-[3px] px-1 select-none"
              >
                {WAVEFORM_HEIGHTS.map((h, idx) => {
                  const played =
                    idx / (WAVEFORM_HEIGHTS.length - 1) <= progressRatio;
                  return (
                    <span
                      key={idx}
                      style={{ height: `${Math.max(16, h * 0.36)}px` }}
                      className={cn(
                        "flex-1 rounded-full transition-colors",
                        played ? "bg-primary" : "bg-muted-foreground/25",
                      )}
                    />
                  );
                })}
                <span
                  style={{ left: `${progressRatio * 100}%` }}
                  className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-primary shadow-sm"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleLoop}
                  title="تکرار آهنگ"
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full hover:bg-muted",
                    isLooping ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Repeat className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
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
                  className="h-8 rounded-full border border-border bg-muted/40 px-2.5 font-mono text-xs font-bold hover:border-primary/40 hover:text-primary"
                >
                  {speed.toFixed(speed % 1 === 0 ? 1 : 2)}x
                </button>
                <a
                  href={song.audioUrl}
                  download
                  target="_blank"
                  rel="noreferrer"
                  title="دانلود آهنگ"
                  className="flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <Download className="size-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Body */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main Column: Lyrics / Game / Vocabulary */}
        <div className="rounded-3xl border border-border bg-card shadow-xs lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 pt-5 pb-0">
            <div className="flex items-center gap-5">
              {(
                [
                  { id: "lyrics", label: "متن و ترجمه آهنگ", icon: Music },
                  { id: "game", label: "بازی جای خالی", icon: Gamepad2 },
                  {
                    id: "vocabulary",
                    label: `واژگان آهنگ (${keyWords.length})`,
                    icon: BookOpen,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 border-b-2 pb-3 text-xs font-bold transition-colors sm:text-sm",
                      active
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === "lyrics" && (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setShowTranslation((prev) => !prev)}
                className="mb-3 gap-1.5 rounded-full"
              >
                <Languages className="size-3.5" />
                {showTranslation ? "مخفی کردن ترجمه فارسی" : "نمایش ترجمه فارسی"}
              </Button>
            )}
          </div>

          <div className="p-6">
            {activeTab === "lyrics" && (
              <div className="max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
                {lines.map((line, idx) => {
                  const isCurrent = idx === activeLineIndex;
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => {
                        seekTo(line.timeSeconds);
                        if (!isPlaying) togglePlay();
                      }}
                      className={cn(
                        "block w-full rounded-2xl border-r-4 px-4 py-3 text-right transition-all",
                        isCurrent
                          ? "border-primary bg-primary/8 shadow-2xs"
                          : "border-transparent hover:bg-muted/50",
                      )}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span
                          dir="ltr"
                          className="text-left text-sm font-bold leading-7 text-foreground sm:text-base"
                        >
                          {line.text}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                          {formatTime(line.timeSeconds)}
                        </span>
                      </div>
                      {showTranslation && line.translationFa && (
                        <p className="text-xs leading-6 text-muted-foreground">
                          {line.translationFa}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === "game" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/20 bg-primary/8 px-4 py-3">
                  <p className="text-xs font-bold text-primary">
                    به آهنگ گوش بده و کلمه جاافتاده در هر خط را انتخاب کن!
                  </p>
                  <Badge className="rounded-full">
                    امتیاز: {correctCount} / {gameItems.length}
                  </Badge>
                </div>

                {gameItems.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    برای ساخت بازی جای خالی، متن آهنگ کوتاه است.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {gameItems.map((item, idx) => {
                      const picked = gameAnswers[item.id];
                      return (
                        <div
                          key={item.id}
                          className="space-y-3 rounded-2xl border border-border bg-muted/25 p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-muted-foreground">
                              سوال {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                seekTo(item.timeSeconds);
                                if (!isPlaying) togglePlay();
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                            >
                              <Play className="size-3 fill-current" />
                              پخش همین خط ({formatTime(item.timeSeconds)})
                            </button>
                          </div>

                          <p
                            dir="ltr"
                            className="text-left text-sm font-semibold text-foreground"
                          >
                            {item.masked}
                          </p>

                          <div dir="ltr" className="flex flex-wrap gap-2">
                            {item.options.map((opt) => {
                              const isSelected = picked === opt;
                              const isCorrect = opt === item.answer;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setGameAnswers((prev) => ({
                                      ...prev,
                                      [item.id]: opt,
                                    }))
                                  }
                                  className={cn(
                                    "rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                                    !picked
                                      ? "border-border bg-card hover:border-primary"
                                      : isCorrect
                                        ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                                        : isSelected
                                          ? "border-destructive bg-destructive/15 text-destructive"
                                          : "border-border bg-card opacity-50",
                                  )}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {Object.keys(gameAnswers).length > 0 && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setGameAnswers({})}
                        className="gap-1.5 rounded-full"
                      >
                        <CheckCircle2 className="size-4" />
                        شروع مجدد بازی
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "vocabulary" && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {keyWords.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => speakWord(word)}
                    className="flex items-center justify-between rounded-2xl border border-border bg-muted/25 px-4 py-3 text-left transition-colors hover:border-primary/40"
                  >
                    <span dir="ltr" className="font-mono text-sm font-bold">
                      {word}
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Volume2 className="size-4" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: Related Songs */}
        <aside className="space-y-6 lg:col-span-4">
          {relatedSongs.length > 0 && (
            <div className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-base font-extrabold text-foreground">
                آهنگ‌های مشابه
              </h2>
              <div className="space-y-3">
                {relatedSongs.map((item) => (
                  <Link
                    key={item.id}
                    href={`/music/${item.slug}`}
                    className="group flex items-center gap-3 rounded-2xl border border-border/70 bg-muted/20 p-2.5 transition-all hover:border-primary/40 hover:bg-card"
                  >
                    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/12 text-primary">
                      {item.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.coverImageUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Disc3 className="size-6" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-bold group-hover:text-primary">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.artist} • سطح {item.level}
                      </p>
                    </div>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Play className="size-3.5 fill-current" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      <CommentsSection commentableType="song" commentableId={song.id} />
    </div>
  );
}
