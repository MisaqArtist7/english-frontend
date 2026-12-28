"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  ImagePlus,
  Loader2,
  Music2,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import {
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import {
  createPodcast,
  deletePodcast,
  getManagePodcasts,
  updatePodcast,
  uploadPodcastMedia,
} from "../services/podcast.client";
import type {
  CreatePodcastPayload,
  PodcastItem,
  PodcastStatus,
} from "../types/podcast.types";

const CEFR_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const PERSIAN_TO_LATIN: Record<string, string> = {
  ا: "a",
  آ: "a",
  أ: "a",
  إ: "e",
  ب: "b",
  پ: "p",
  ت: "t",
  ث: "s",
  ج: "j",
  چ: "ch",
  ح: "h",
  خ: "kh",
  د: "d",
  ذ: "z",
  ر: "r",
  ز: "z",
  ژ: "zh",
  س: "s",
  ش: "sh",
  ص: "s",
  ض: "z",
  ط: "t",
  ظ: "z",
  ع: "a",
  غ: "gh",
  ف: "f",
  ق: "gh",
  ک: "k",
  ك: "k",
  گ: "g",
  ل: "l",
  م: "m",
  ن: "n",
  و: "v",
  ه: "h",
  ة: "h",
  ی: "y",
  ي: "y",
  ئ: "y",
};

function slugifyText(input: string): string {
  const normalized = input
    .trim()
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)))
    .replace(/\u200c/g, " ")
    .split("")
    .map((ch) => PERSIAN_TO_LATIN[ch] ?? ch)
    .join("");

  return normalized
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

interface PodcastManagerProps {
  canDelete?: boolean;
  onCountChange?: (count: number) => void;
}

export function PodcastManager({
  canDelete = false,
  onCountChange,
}: PodcastManagerProps) {
  const { token } = useAuth();
  const formRef = useRef<HTMLDivElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [podcasts, setPodcasts] = useState<PodcastItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | PodcastStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [language, setLanguage] = useState<Language>("english");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [status, setStatus] = useState<PodcastStatus>("published");
  const [episodeNumber, setEpisodeNumber] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [audioFileName, setAudioFileName] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverFileName, setCoverFileName] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [description, setDescription] = useState("");
  const [transcription, setTranscription] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [showSeo, setShowSeo] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadPodcasts = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const list = await getManagePodcasts(token);
      setPodcasts(list);
      onCountChange?.(list.length);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "خطا در دریافت لیست پادکست‌ها.",
      });
    } finally {
      setLoadingList(false);
    }
  }, [token, onCountChange]);

  useEffect(() => {
    let active = true;
    if (!token) return;

    getManagePodcasts(token)
      .then((list) => {
        if (!active) return;
        setPodcasts(list);
        onCountChange?.(list.length);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "خطا در دریافت لیست پادکست‌ها.",
        });
      });

    return () => {
      active = false;
    };
  }, [token, onCountChange]);

  const filteredPodcasts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return podcasts.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [podcasts, statusFilter, searchQuery]);

  const transcriptionWordCount = useMemo(() => {
    const trimmed = transcription.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [transcription]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setLanguage("english");
    setLevel("B1");
    setStatus("published");
    setEpisodeNumber("");
    setDurationMinutes("");
    setAudioUrl("");
    setAudioFileName(null);
    setCoverImageUrl("");
    setCoverFileName(null);
    if (audioInputRef.current) audioInputRef.current.value = "";
    if (coverInputRef.current) coverInputRef.current.value = "";
    setDescription("");
    setTranscription("");
    setMetaTitle("");
    setMetaDescription("");
    setShowSeo(false);
  }

  function startEdit(podcast: PodcastItem) {
    setFeedback(null);
    setEditingId(podcast.id);
    setTitle(podcast.title);
    setSlug(podcast.slug);
    setLanguage(podcast.language);
    setLevel(podcast.level);
    setStatus(podcast.status === "draft" ? "draft" : "published");
    setEpisodeNumber(
      podcast.episodeNumber !== null ? String(podcast.episodeNumber) : "",
    );
    setDurationMinutes(
      podcast.durationMinutes !== null ? String(podcast.durationMinutes) : "",
    );
    setAudioUrl(podcast.audioUrl);
    setAudioFileName(podcast.audioUrl.split("/").pop() ?? null);
    setCoverImageUrl(podcast.coverImageUrl ?? "");
    setCoverFileName(
      podcast.coverImageUrl ? (podcast.coverImageUrl.split("/").pop() ?? null) : null,
    );
    setDescription(podcast.description ?? "");
    setTranscription(podcast.transcription);
    setMetaTitle(podcast.metaTitle ?? "");
    setMetaDescription(podcast.metaDescription ?? "");
    setShowSeo(Boolean(podcast.metaTitle || podcast.metaDescription));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    setSlug(slugifyText(nextTitle));
  }

  async function handleAudioFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!token) {
      setFeedback({
        type: "error",
        message: "برای آپلود فایل صوتی ابتدا وارد حساب خود شوید.",
      });
      return;
    }

    // Auto-detect duration in minutes if user hasn't entered one yet
    if (!durationMinutes) {
      const objectUrl = URL.createObjectURL(file);
      const probe = new Audio(objectUrl);
      probe.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(probe.duration) && probe.duration > 0) {
          setDurationMinutes(String(Math.max(1, Math.round(probe.duration / 60))));
        }
        URL.revokeObjectURL(objectUrl);
      });
      probe.addEventListener("error", () => {
        URL.revokeObjectURL(objectUrl);
      });
    }

    setFeedback(null);
    setUploadingAudio(true);
    try {
      const uploaded = await uploadPodcastMedia(token, file, "audio");
      setAudioUrl(uploaded.url);
      setAudioFileName(file.name);
      setFeedback({
        type: "success",
        message: `فایل صوتی «${file.name}» با موفقیت آپلود شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در آپلود فایل صوتی.",
      });
    } finally {
      setUploadingAudio(false);
      e.target.value = "";
    }
  }

  async function handleCoverFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!token) {
      setFeedback({
        type: "error",
        message: "برای آپلود تصویر کاور ابتدا وارد حساب خود شوید.",
      });
      return;
    }

    setFeedback(null);
    setUploadingCover(true);
    try {
      const uploaded = await uploadPodcastMedia(token, file, "cover");
      setCoverImageUrl(uploaded.url);
      setCoverFileName(file.name);
      setFeedback({
        type: "success",
        message: `تصویر کاور «${file.name}» با موفقیت آپلود شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در آپلود تصویر کاور.",
      });
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!token) {
      setFeedback({
        type: "error",
        message: "برای ثبت پادکست ابتدا با حساب استاد یا ادمین وارد شوید.",
      });
      return;
    }

    const cleanTitle = title.trim();
    const cleanSlug = slug.trim().toLowerCase();
    const cleanAudioUrl = audioUrl.trim();
    const cleanCoverUrl = coverImageUrl.trim();
    const cleanTranscription = transcription.trim();

    if (cleanTitle.length < 5) {
      setFeedback({
        type: "error",
        message: "عنوان پادکست باید حداقل ۵ کاراکتر باشد.",
      });
      return;
    }
    if (!SLUG_REGEX.test(cleanSlug)) {
      setFeedback({
        type: "error",
        message:
          "نامک (Slug) فقط باید شامل حروف کوچک انگلیسی، عدد و خط تیره (-) باشد.",
      });
      return;
    }
    if (!isValidHttpUrl(cleanAudioUrl)) {
      setFeedback({
        type: "error",
        message: "لطفاً ابتدا فایل صوتی اپیزود را انتخاب و آپلود کنید.",
      });
      return;
    }
    if (cleanCoverUrl && !isValidHttpUrl(cleanCoverUrl)) {
      setFeedback({
        type: "error",
        message: "لینک تصویر کاور معتبر نیست.",
      });
      return;
    }
    if (cleanTranscription.length < 20) {
      setFeedback({
        type: "error",
        message: "متن اپیزود (Transcription) باید حداقل ۲۰ کاراکتر باشد.",
      });
      return;
    }

    const payload: CreatePodcastPayload = {
      title: cleanTitle,
      slug: cleanSlug,
      audioUrl: cleanAudioUrl,
      transcription: cleanTranscription,
      language,
      level,
      status,
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(cleanCoverUrl ? { coverImageUrl: cleanCoverUrl } : {}),
      ...(episodeNumber ? { episodeNumber: Number(episodeNumber) } : {}),
      ...(durationMinutes ? { durationMinutes: Number(durationMinutes) } : {}),
      ...(metaTitle.trim() ? { metaTitle: metaTitle.trim() } : {}),
      ...(metaDescription.trim()
        ? { metaDescription: metaDescription.trim() }
        : {}),
    };

    setSubmitting(true);
    try {
      if (editingId !== null) {
        const updated = await updatePodcast(editingId, token, payload);
        setPodcasts((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
        setFeedback({
          type: "success",
          message: `اپیزود «${updated.title}» با موفقیت به‌روزرسانی شد.`,
        });
        resetForm();
      } else {
        const created = await createPodcast(token, payload);
        setPodcasts((prev) => {
          const next = [created, ...prev];
          onCountChange?.(next.length);
          return next;
        });
        setFeedback({
          type: "success",
          message:
            created.status === "published"
              ? `اپیزود «${created.title}» با موفقیت منتشر شد.`
              : `اپیزود «${created.title}» به‌صورت پیش‌نویس ذخیره شد.`,
        });
        resetForm();
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "خطا در ذخیره اطلاعات پادکست.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(podcast: PodcastItem) {
    if (!token) return;
    setFeedback(null);
    setActionId(podcast.id);
    const nextStatus: PodcastStatus =
      podcast.status === "published" ? "draft" : "published";
    try {
      const updated = await updatePodcast(podcast.id, token, {
        status: nextStatus,
      });
      setPodcasts((prev) =>
        prev.map((item) => (item.id === podcast.id ? updated : item)),
      );
      setFeedback({
        type: "success",
        message:
          nextStatus === "published"
            ? `اپیزود «${updated.title}» منتشر شد.`
            : `اپیزود «${updated.title}» به پیش‌نویس منتقل شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در تغییر وضعیت اپیزود.",
      });
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(podcast: PodcastItem) {
    if (!token || !canDelete) return;
    setFeedback(null);
    setActionId(podcast.id);
    try {
      await deletePodcast(podcast.id, token);
      setPodcasts((prev) => {
        const next = prev.filter((item) => item.id !== podcast.id);
        onCountChange?.(next.length);
        return next;
      });
      if (editingId === podcast.id) {
        resetForm();
      }
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        message: `اپیزود «${podcast.title}» با موفقیت حذف شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در حذف اپیزود.",
      });
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "error"
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-primary/30 bg-primary/10 text-foreground"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div ref={formRef}>
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              {editingId !== null ? (
                <>
                  <Pencil className="size-4 text-primary" />
                  ویرایش اپیزود #{editingId}
                </>
              ) : (
                <>
                  <PlusCircle className="size-4 text-primary" />
                  افزودن اپیزود پادکست جدید
                </>
              )}
            </CardTitle>
            {editingId !== null && (
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={resetForm}
                className="gap-1"
              >
                <X className="size-3.5" />
                انصراف از ویرایش
              </Button>
            )}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    عنوان اپیزود *
                  </label>
                  <Input
                    required
                    minLength={5}
                    maxLength={200}
                    placeholder="مثلاً: اپیزود ۱ — اصطلاحات روزمره انگلیسی"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نامک (Slug — تولید خودکار از عنوان)
                  </label>
                  <Input
                    required
                    disabled
                    tabIndex={-1}
                    dir="ltr"
                    placeholder="everyday-english-idioms-ep-1"
                    value={slug}
                    className="pointer-events-none caret-transparent select-none bg-muted/60 font-mono text-xs text-muted-foreground disabled:opacity-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    زبان *
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="english">انگلیسی</option>
                    <option value="german">آلمانی</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    سطح CEFR *
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as CefrLevel)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm"
                  >
                    {CEFR_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    وضعیت انتشار
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PodcastStatus)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="published">منتشرشده</option>
                    <option value="draft">پیش‌نویس</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    شماره اپیزود
                  </label>
                  <Input
                    type="number"
                    min={1}
                    placeholder="مثلاً 1"
                    value={episodeNumber}
                    onChange={(e) => setEpisodeNumber(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    مدت (دقیقه)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    placeholder="مثلاً 14"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                      <Music2 className="size-3.5 text-primary" />
                      فایل صوتی اپیزود *
                    </label>
                    {audioUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setAudioUrl("");
                          setAudioFileName(null);
                          if (audioInputRef.current) {
                            audioInputRef.current.value = "";
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-destructive hover:underline"
                      >
                        <X className="size-3" />
                        حذف فایل
                      </button>
                    )}
                  </div>

                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/mp4,audio/x-m4a,audio/aac,audio/webm"
                    onChange={handleAudioFileSelect}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={uploadingAudio}
                      onClick={() => audioInputRef.current?.click()}
                      className="gap-1.5"
                    >
                      {uploadingAudio ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Upload className="size-3.5" />
                      )}
                      {uploadingAudio
                        ? "در حال آپلود صوت..."
                        : audioUrl
                          ? "تغییر فایل صوتی"
                          : "انتخاب فایل صوتی"}
                    </Button>
                    <span className="truncate text-xs text-muted-foreground">
                      {audioFileName ?? "MP3, WAV, M4A, OGG (حداکثر ۵۰ مگابایت)"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                      <ImagePlus className="size-3.5 text-primary" />
                      تصویر کاور اپیزود (اختیاری)
                    </label>
                    {coverImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setCoverImageUrl("");
                          setCoverFileName(null);
                          if (coverInputRef.current) {
                            coverInputRef.current.value = "";
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] text-destructive hover:underline"
                      >
                        <X className="size-3" />
                        حذف تصویر
                      </button>
                    )}
                  </div>

                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleCoverFileSelect}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={uploadingCover}
                      onClick={() => coverInputRef.current?.click()}
                      className="gap-1.5"
                    >
                      {uploadingCover ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="size-3.5" />
                      )}
                      {uploadingCover
                        ? "در حال آپلود تصویر..."
                        : coverImageUrl
                          ? "تغییر تصویر کاور"
                          : "انتخاب تصویر کاور"}
                    </Button>
                    <span className="truncate text-xs text-muted-foreground">
                      {coverFileName ?? "JPG, PNG, WEBP (حداکثر ۵ مگابایت)"}
                    </span>
                  </div>

                  {isValidHttpUrl(coverImageUrl.trim()) && (
                    <div className="pt-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverImageUrl.trim()}
                        alt="پیش‌نمایش کاور پادکست"
                        className="h-20 w-32 rounded-lg border border-border object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {isValidHttpUrl(audioUrl.trim()) && (
                <div className="rounded-xl border border-primary/25 bg-primary/5 p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-primary">
                    <Headphones className="size-3.5" />
                    پیش‌نمایش فایل صوتی
                  </p>
                  <audio
                    controls
                    src={audioUrl.trim()}
                    className="h-9 w-full"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  توضیحات کوتاه اپیزود (اختیاری)
                </label>
                <textarea
                  rows={2}
                  placeholder="خلاصه‌ای از نکات و واژگان این اپیزود..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-muted-foreground">
                    متن کامل اپیزود (Transcription) *
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    {transcriptionWordCount} کلمه • {transcription.trim().length}{" "}
                    کاراکتر (حداقل ۲۰)
                  </span>
                </div>
                <textarea
                  required
                  minLength={20}
                  rows={6}
                  dir="ltr"
                  placeholder="Welcome to episode one. Today we explore ten common English idioms..."
                  value={transcription}
                  onChange={(e) => setTranscription(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background p-3 text-left text-sm leading-7 outline-none focus:border-primary"
                />
              </div>

              <div className="rounded-xl border border-border bg-muted/25">
                <button
                  type="button"
                  onClick={() => setShowSeo((prev) => !prev)}
                  className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold text-foreground"
                >
                  <span>تنظیمات سئو (Meta Title و Meta Description - اختیاری)</span>
                  {showSeo ? (
                    <ChevronUp className="size-4 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-4 text-muted-foreground" />
                  )}
                </button>

                {showSeo && (
                  <div className="grid gap-3 border-t border-border p-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Meta Title</span>
                        <span>{metaTitle.length}/70</span>
                      </div>
                      <Input
                        maxLength={70}
                        placeholder="عنوان سئو صفحه پادکست"
                        value={metaTitle}
                        onChange={(e) => setMetaTitle(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span>Meta Description</span>
                        <span>{metaDescription.length}/170</span>
                      </div>
                      <Input
                        maxLength={170}
                        placeholder="توضیحات سئو برای موتورهای جستجو"
                        value={metaDescription}
                        onChange={(e) => setMetaDescription(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button
                  type="submit"
                  disabled={submitting || uploadingAudio || uploadingCover}
                >
                  {submitting
                    ? "در حال ذخیره..."
                    : editingId !== null
                      ? "ذخیره تغییرات اپیزود"
                      : status === "published"
                        ? "انتشار اپیزود پادکست"
                        : "ذخیره به‌عنوان پیش‌نویس"}
                </Button>
                {editingId !== null && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={resetForm}
                    disabled={submitting}
                  >
                    لغو
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Headphones className="size-4 text-primary" />
              لیست اپیزودهای ثبت‌شده ({podcasts.length})
            </CardTitle>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={loadPodcasts}
              disabled={loadingList}
              className="gap-1.5"
            >
              <RefreshCw
                className={`size-3.5 ${loadingList ? "animate-spin" : ""}`}
              />
              بروزرسانی
            </Button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="جستجو در عنوان یا نامک..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-8 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "همه" },
                  { id: "published", label: "منتشرشده" },
                  { id: "draft", label: "پیش‌نویس" },
                ] as const
              ).map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="xs"
                  variant={statusFilter === item.id ? "default" : "outline"}
                  onClick={() => setStatusFilter(item.id)}
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {loadingList && podcasts.length === 0 ? (
            <div className="h-28 animate-pulse rounded-xl border border-border bg-muted/40" />
          ) : filteredPodcasts.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              اپیزودی با این فیلتر یافت نشد.
            </p>
          ) : (
            filteredPodcasts.map((podcast) => {
              const isPublished = podcast.status === "published";
              const isBusy = actionId === podcast.id;
              const isConfirmingDelete = confirmDeleteId === podcast.id;

              return (
                <div
                  key={podcast.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant={isPublished ? "default" : "outline"}
                        className="text-[11px]"
                      >
                        {isPublished ? "منتشرشده" : "پیش‌نویس"}
                      </Badge>
                      <Badge variant="secondary" className="gap-1 text-[11px]">
                        <Globe className="size-3 text-primary" />
                        {LANGUAGE_LABELS[podcast.language]}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {podcast.level}
                      </Badge>
                      {podcast.episodeNumber !== null && (
                        <Badge variant="outline" className="text-[11px]">
                          اپیزود #{podcast.episodeNumber}
                        </Badge>
                      )}
                      {podcast.durationMinutes !== null && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="size-3" />
                          {podcast.durationMinutes} دقیقه
                        </span>
                      )}
                    </div>

                    <p className="truncate text-sm font-bold text-foreground">
                      {podcast.title}
                    </p>
                    <p
                      dir="ltr"
                      className="truncate text-left font-mono text-[11px] text-muted-foreground"
                    >
                      /podcasts/{podcast.slug}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {isPublished && (
                      <Button
                        size="xs"
                        variant="outline"
                        render={<Link href={`/podcasts/${podcast.slug}`} />}
                        className="gap-1"
                      >
                        <ExternalLink className="size-3.5" />
                        مشاهده
                      </Button>
                    )}

                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleToggleStatus(podcast)}
                      className="gap-1"
                    >
                      {isPublished ? (
                        <>
                          <EyeOff className="size-3.5" />
                          پیش‌نویس
                        </>
                      ) : (
                        <>
                          <Eye className="size-3.5" />
                          انتشار
                        </>
                      )}
                    </Button>

                    <Button
                      type="button"
                      size="xs"
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() => startEdit(podcast)}
                      className="gap-1"
                    >
                      <Pencil className="size-3.5" />
                      ویرایش
                    </Button>

                    {canDelete &&
                      (isConfirmingDelete ? (
                        <>
                          <Button
                            type="button"
                            size="xs"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => handleDelete(podcast)}
                          >
                            تایید حذف
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            disabled={isBusy}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            لغو
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          size="xs"
                          variant="destructive"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(podcast.id)}
                          className="gap-1"
                        >
                          <Trash2 className="size-3.5" />
                          حذف
                        </Button>
                      ))}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
