"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import {
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  ImagePlus,
  Loader2,
  Music,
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
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import {
  createSong,
  deleteSong,
  getManageSongs,
  updateSong,
  uploadSongMedia,
} from "../services/song.client";
import {
  SONG_GENRE_LABELS,
  type CreateSongPayload,
  type SongGenre,
  type SongItem,
  type SongStatus,
} from "../types/song.types";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_TO_LATIN: Record<string, string> = {
  ا: "a", آ: "a", أ: "a", إ: "e", ب: "b", پ: "p", ت: "t", ث: "s",
  ج: "j", چ: "ch", ح: "h", خ: "kh", د: "d", ذ: "z", ر: "r", ز: "z",
  ژ: "zh", س: "s", ش: "sh", ص: "s", ض: "z", ط: "t", ظ: "z", ع: "a",
  غ: "gh", ف: "f", ق: "gh", ک: "k", ك: "k", گ: "g", ل: "l", م: "m",
  ن: "n", و: "v", ه: "h", ة: "h", ی: "y", ي: "y", ئ: "y",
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

const GENRES = Object.keys(SONG_GENRE_LABELS) as SongGenre[];

export function MusicManager({ canDelete = false }: { canDelete?: boolean }) {
  const { token } = useAuth();
  const formRef = useRef<HTMLDivElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const [songs, setSongs] = useState<SongItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SongStatus>("all");

  // Form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [artist, setArtist] = useState("");
  const [language, setLanguage] = useState<Language>("english");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [genre, setGenre] = useState<SongGenre>("pop");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [status, setStatus] = useState<SongStatus>("published");
  const [description, setDescription] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [translationFa, setTranslationFa] = useState("");

  const [audioUrl, setAudioUrl] = useState("");
  const [audioName, setAudioName] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverName, setCoverName] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadSongs = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const list = await getManageSongs(token);
      setSongs(list);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در دریافت لیست آهنگ‌ها.",
      });
    } finally {
      setLoadingList(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    if (!token) return;
    getManageSongs(token)
      .then((list) => {
        if (active) setSongs(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const filteredSongs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return songs.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
      );
    });
  }, [songs, searchQuery, statusFilter]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setArtist("");
    setLanguage("english");
    setLevel("B1");
    setGenre("pop");
    setDurationMinutes("");
    setStatus("published");
    setDescription("");
    setLyrics("");
    setTranslationFa("");
    setAudioUrl("");
    setAudioName(null);
    setCoverImageUrl("");
    setCoverName(null);
  }

  function startEdit(song: SongItem) {
    setFeedback(null);
    setEditingId(song.id);
    setTitle(song.title);
    setSlug(song.slug);
    setArtist(song.artist);
    setLanguage(song.language);
    setLevel(song.level);
    setGenre((song.genre as SongGenre) || "pop");
    setDurationMinutes(
      song.durationMinutes ? String(song.durationMinutes) : "",
    );
    setStatus(song.status === "draft" ? "draft" : "published");
    setDescription(song.description ?? "");
    setLyrics(song.lyrics);
    setTranslationFa(song.translationFa ?? "");
    setAudioUrl(song.audioUrl);
    setAudioName(song.audioUrl.split("/").pop() ?? null);
    setCoverImageUrl(song.coverImageUrl ?? "");
    setCoverName(song.coverImageUrl?.split("/").pop() ?? null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleAudioSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    if (!durationMinutes) {
      const url = URL.createObjectURL(file);
      const probe = new Audio(url);
      probe.addEventListener("loadedmetadata", () => {
        if (Number.isFinite(probe.duration) && probe.duration > 0) {
          setDurationMinutes(
            String(Math.max(1, Math.round(probe.duration / 60))),
          );
        }
        URL.revokeObjectURL(url);
      });
      probe.addEventListener("error", () => URL.revokeObjectURL(url));
    }

    setFeedback(null);
    setUploadingAudio(true);
    try {
      const uploaded = await uploadSongMedia(token, file, "audio");
      setAudioUrl(uploaded.url);
      setAudioName(file.name);
      setFeedback({
        type: "success",
        message: `فایل صوتی «${file.name}» آپلود شد.`,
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

  async function handleCoverSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setFeedback(null);
    setUploadingCover(true);
    try {
      const uploaded = await uploadSongMedia(token, file, "cover");
      setCoverImageUrl(uploaded.url);
      setCoverName(file.name);
      setFeedback({
        type: "success",
        message: `کاور آلبوم «${file.name}» آپلود شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در آپلود کاور.",
      });
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);

    if (!isValidHttpUrl(audioUrl.trim())) {
      setFeedback({
        type: "error",
        message: "لطفاً ابتدا فایل صوتی آهنگ را انتخاب و آپلود کنید.",
      });
      return;
    }

    const payload: CreateSongPayload = {
      title: title.trim(),
      slug: slug.trim().toLowerCase(),
      artist: artist.trim(),
      lyrics: lyrics.trim(),
      audioUrl: audioUrl.trim(),
      language,
      level,
      genre,
      status,
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(translationFa.trim() ? { translationFa: translationFa.trim() } : {}),
      ...(coverImageUrl.trim() ? { coverImageUrl: coverImageUrl.trim() } : {}),
      ...(durationMinutes ? { durationMinutes: Number(durationMinutes) } : {}),
    };

    setSubmitting(true);
    try {
      if (editingId !== null) {
        const updated = await updateSong(editingId, token, payload);
        setSongs((prev) => prev.map((s) => (s.id === editingId ? updated : s)));
        setFeedback({
          type: "success",
          message: `آهنگ «${updated.title}» به‌روزرسانی شد.`,
        });
      } else {
        const created = await createSong(token, payload);
        setSongs((prev) => [created, ...prev]);
        setFeedback({
          type: "success",
          message: `آهنگ «${created.title}» با موفقیت ثبت شد.`,
        });
      }
      resetForm();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در ذخیره آهنگ.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(song: SongItem) {
    if (!token) return;
    setActionId(song.id);
    const nextStatus: SongStatus =
      song.status === "published" ? "draft" : "published";
    try {
      const updated = await updateSong(song.id, token, { status: nextStatus });
      setSongs((prev) => prev.map((s) => (s.id === song.id ? updated : s)));
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(song: SongItem) {
    if (!token || !canDelete) return;
    setActionId(song.id);
    try {
      await deleteSong(song.id, token);
      setSongs((prev) => prev.filter((s) => s.id !== song.id));
      if (editingId === song.id) resetForm();
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        message: `آهنگ «${song.title}» حذف شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در حذف آهنگ.",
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
                  ویرایش آهنگ #{editingId}
                </>
              ) : (
                <>
                  <PlusCircle className="size-4 text-primary" />
                  افزودن آهنگ جدید با متن و ترجمه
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
                انصراف
              </Button>
            )}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نام آهنگ *
                  </label>
                  <Input
                    required
                    placeholder="Someone Like You"
                    value={title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTitle(val);
                      setSlug(slugifyText(val));
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    خواننده (Artist) *
                  </label>
                  <Input
                    required
                    placeholder="Adele"
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نامک (Slug — خودکار)
                  </label>
                  <Input
                    required
                    disabled
                    tabIndex={-1}
                    dir="ltr"
                    value={slug}
                    placeholder="someone-like-you"
                    className="pointer-events-none caret-transparent select-none bg-muted/60 font-mono text-xs text-muted-foreground disabled:opacity-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    زبان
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
                    سطح CEFR
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as CefrLevel)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm"
                  >
                    {CEFR_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    سبک موسیقی
                  </label>
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value as SongGenre)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {GENRES.map((g) => (
                      <option key={g} value={g}>
                        {SONG_GENRE_LABELS[g]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    مدت (دقیقه)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    placeholder="4"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    وضعیت
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as SongStatus)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="published">منتشرشده</option>
                    <option value="draft">پیش‌نویس</option>
                  </select>
                </div>
              </div>

              {/* Audio & Cover Upload */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
                  <label className="flex items-center gap-1.5 text-xs font-medium">
                    <Headphones className="size-3.5 text-primary" />
                    فایل صوتی آهنگ (MP3 / WAV) *
                  </label>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleAudioSelect}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="xs"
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
                        ? "در حال آپلود..."
                        : audioUrl
                          ? "تغییر فایل صوتی"
                          : "انتخاب فایل صوتی"}
                    </Button>
                    <span className="truncate text-xs text-muted-foreground">
                      {audioName ?? "MP3, WAV, M4A (تا ۵۰ مگابایت)"}
                    </span>
                  </div>
                  {isValidHttpUrl(audioUrl.trim()) && (
                    <audio controls src={audioUrl.trim()} className="h-8 w-full" />
                  )}
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
                  <label className="flex items-center gap-1.5 text-xs font-medium">
                    <ImagePlus className="size-3.5 text-primary" />
                    کاور آلبوم (اختیاری)
                  </label>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCoverSelect}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      size="xs"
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
                        ? "در حال آپلود..."
                        : coverImageUrl
                          ? "تغییر کاور"
                          : "انتخاب کاور"}
                    </Button>
                    <span className="truncate text-xs text-muted-foreground">
                      {coverName ?? "JPG, PNG, WEBP"}
                    </span>
                  </div>
                </div>
              </div>

              <Input
                placeholder="توضیح کوتاه آموزشی درباره اصطلاحات و نکات این آهنگ (اختیاری)..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />

              {/* Bilingual Lyrics Textareas */}
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    متن کامل آهنگ (Lyrics — هر خط جدا، تایم‌کد اختیاری مثل [00:15]) *
                  </label>
                  <textarea
                    required
                    minLength={20}
                    rows={7}
                    dir="ltr"
                    placeholder="[00:00] First line of the song..."
                    value={lyrics}
                    onChange={(e) => setLyrics(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background p-3 text-left text-sm leading-7 outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    ترجمه فارسی خط‌به‌خط (اختیاری — هم‌ردیف با خطوط متن)
                  </label>
                  <textarea
                    rows={7}
                    placeholder="ترجمه خط اول آهنگ..."
                    value={translationFa}
                    onChange={(e) => setTranslationFa(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-7 outline-none focus:border-primary"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting || uploadingAudio || uploadingCover}
              >
                {submitting
                  ? "در حال ذخیره..."
                  : editingId !== null
                    ? "ذخیره تغییرات آهنگ"
                    : "ثبت آهنگ جدید"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* List */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Music className="size-4 text-primary" />
              لیست آهنگ‌های ثبت‌شده ({songs.length})
            </CardTitle>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={loadSongs}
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
                placeholder="جستجو در نام آهنگ یا خواننده..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-8 text-xs"
              />
            </div>

            <div className="flex gap-1.5">
              {(["all", "published", "draft"] as const).map((st) => (
                <Button
                  key={st}
                  type="button"
                  size="xs"
                  variant={statusFilter === st ? "default" : "outline"}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === "all"
                    ? "همه"
                    : st === "published"
                      ? "منتشرشده"
                      : "پیش‌نویس"}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-2.5">
          {filteredSongs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              آهنگی ثبت نشده است.
            </p>
          ) : (
            filteredSongs.map((song) => {
              const isPublished = song.status === "published";
              const isBusy = actionId === song.id;
              return (
                <div
                  key={song.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/25 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant={isPublished ? "default" : "outline"}
                        className="text-[11px]"
                      >
                        {isPublished ? "منتشرشده" : "پیش‌نویس"}
                      </Badge>
                      <Badge variant="secondary" className="gap-1 text-[11px]">
                        <Globe className="size-3 text-primary" />
                        {LANGUAGE_LABELS[song.language]}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {song.level}
                      </Badge>
                    </div>
                    <p className="truncate text-sm font-bold">
                      {song.title} —{" "}
                      <span className="font-medium text-primary">
                        {song.artist}
                      </span>
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {isPublished && (
                      <Button
                        size="xs"
                        variant="outline"
                        render={<Link href={`/music/${song.slug}`} />}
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
                      onClick={() => handleToggleStatus(song)}
                      className="gap-1"
                    >
                      {isPublished ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                      {isPublished ? "پیش‌نویس" : "انتشار"}
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() => startEdit(song)}
                      className="gap-1"
                    >
                      <Pencil className="size-3.5" />
                      ویرایش
                    </Button>
                    {canDelete &&
                      (confirmDeleteId === song.id ? (
                        <>
                          <Button
                            type="button"
                            size="xs"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => handleDelete(song)}
                          >
                            تایید حذف
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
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
                          onClick={() => setConfirmDeleteId(song.id)}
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
