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
  BookMarked,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  Headphones,
  ImagePlus,
  Loader2,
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
  createBook,
  deleteBook,
  getManageBooks,
  updateBook,
  uploadBookMedia,
} from "../services/book.client";
import {
  BOOK_CATEGORY_LABELS,
  type BookCategory,
  type BookItem,
  type BookStatus,
  type CreateBookPayload,
} from "../types/book.types";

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

const CATEGORIES = Object.keys(BOOK_CATEGORY_LABELS) as BookCategory[];

export function BookManager({ canDelete = false }: { canDelete?: boolean }) {
  const { token } = useAuth();
  const formRef = useRef<HTMLDivElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);

  const [books, setBooks] = useState<BookItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | BookStatus>("all");

  // Form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [author, setAuthor] = useState("");
  const [language, setLanguage] = useState<Language>("english");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [category, setCategory] = useState<BookCategory>("story");
  const [pagesCount, setPagesCount] = useState("");
  const [status, setStatus] = useState<BookStatus>("published");
  const [description, setDescription] = useState("");

  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverName, setCoverName] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [fileUrl, setFileUrl] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [audioUrl, setAudioUrl] = useState("");
  const [audioName, setAudioName] = useState<string | null>(null);
  const [uploadingAudio, setUploadingAudio] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadBooks = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const list = await getManageBooks(token);
      setBooks(list);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در دریافت لیست کتاب‌ها.",
      });
    } finally {
      setLoadingList(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    if (!token) return;
    getManageBooks(token)
      .then((list) => {
        if (active) setBooks(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        (b.author ?? "").toLowerCase().includes(q)
      );
    });
  }, [books, searchQuery, statusFilter]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setAuthor("");
    setLanguage("english");
    setLevel("B1");
    setCategory("story");
    setPagesCount("");
    setStatus("published");
    setDescription("");
    setCoverImageUrl("");
    setCoverName(null);
    setFileUrl("");
    setFileName(null);
    setAudioUrl("");
    setAudioName(null);
  }

  function startEdit(book: BookItem) {
    setFeedback(null);
    setEditingId(book.id);
    setTitle(book.title);
    setSlug(book.slug);
    setAuthor(book.author ?? "");
    setLanguage(book.language);
    setLevel(book.level);
    setCategory((book.category as BookCategory) || "story");
    setPagesCount(book.pagesCount ? String(book.pagesCount) : "");
    setStatus(book.status === "draft" ? "draft" : "published");
    setDescription(book.description ?? "");
    setCoverImageUrl(book.coverImageUrl ?? "");
    setCoverName(book.coverImageUrl?.split("/").pop() ?? null);
    setFileUrl(book.fileUrl);
    setFileName(book.fileUrl.split("/").pop() ?? null);
    setAudioUrl(book.audioUrl ?? "");
    setAudioName(book.audioUrl?.split("/").pop() ?? null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleUpload(
    e: ChangeEvent<HTMLInputElement>,
    kind: "cover" | "file" | "audio",
  ) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setFeedback(null);

    if (kind === "cover") setUploadingCover(true);
    if (kind === "file") setUploadingFile(true);
    if (kind === "audio") setUploadingAudio(true);

    try {
      const uploaded = await uploadBookMedia(token, file, kind);
      if (kind === "cover") {
        setCoverImageUrl(uploaded.url);
        setCoverName(file.name);
      } else if (kind === "file") {
        setFileUrl(uploaded.url);
        setFileName(file.name);
      } else {
        setAudioUrl(uploaded.url);
        setAudioName(file.name);
      }
      setFeedback({
        type: "success",
        message: `فایل «${file.name}» با موفقیت آپلود شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در آپلود فایل.",
      });
    } finally {
      if (kind === "cover") setUploadingCover(false);
      if (kind === "file") setUploadingFile(false);
      if (kind === "audio") setUploadingAudio(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);

    if (!isValidHttpUrl(fileUrl.trim())) {
      setFeedback({
        type: "error",
        message: "لطفاً ابتدا فایل PDF/EPUB کتاب را انتخاب و آپلود کنید.",
      });
      return;
    }

    const payload: CreateBookPayload = {
      title: title.trim(),
      slug: slug.trim().toLowerCase(),
      fileUrl: fileUrl.trim(),
      language,
      level,
      category,
      status,
      ...(author.trim() ? { author: author.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(coverImageUrl.trim() ? { coverImageUrl: coverImageUrl.trim() } : {}),
      ...(audioUrl.trim() ? { audioUrl: audioUrl.trim() } : {}),
      ...(pagesCount ? { pagesCount: Number(pagesCount) } : {}),
    };

    setSubmitting(true);
    try {
      if (editingId !== null) {
        const updated = await updateBook(editingId, token, payload);
        setBooks((prev) => prev.map((b) => (b.id === editingId ? updated : b)));
        setFeedback({
          type: "success",
          message: `کتاب «${updated.title}» به‌روزرسانی شد.`,
        });
      } else {
        const created = await createBook(token, payload);
        setBooks((prev) => [created, ...prev]);
        setFeedback({
          type: "success",
          message: `کتاب «${created.title}» با موفقیت ثبت شد.`,
        });
      }
      resetForm();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در ذخیره کتاب.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(book: BookItem) {
    if (!token) return;
    setActionId(book.id);
    const nextStatus: BookStatus =
      book.status === "published" ? "draft" : "published";
    try {
      const updated = await updateBook(book.id, token, { status: nextStatus });
      setBooks((prev) => prev.map((b) => (b.id === book.id ? updated : b)));
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(book: BookItem) {
    if (!token || !canDelete) return;
    setActionId(book.id);
    try {
      await deleteBook(book.id, token);
      setBooks((prev) => prev.filter((b) => b.id !== book.id));
      if (editingId === book.id) resetForm();
      setConfirmDeleteId(null);
      setFeedback({ type: "success", message: `کتاب «${book.title}» حذف شد.` });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در حذف کتاب.",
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
                  ویرایش کتاب #{editingId}
                </>
              ) : (
                <>
                  <PlusCircle className="size-4 text-primary" />
                  افزودن کتاب جدید به کتابخانه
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
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    عنوان کتاب *
                  </label>
                  <Input
                    required
                    minLength={3}
                    placeholder="مثلاً: Short Stories in English"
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
                    نامک (Slug — خودکار)
                  </label>
                  <Input
                    required
                    disabled
                    tabIndex={-1}
                    dir="ltr"
                    value={slug}
                    placeholder="short-stories-in-english"
                    className="pointer-events-none caret-transparent select-none bg-muted/60 font-mono text-xs text-muted-foreground disabled:opacity-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نویسنده
                  </label>
                  <Input
                    placeholder="Olly Richards"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                  />
                </div>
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
                    {CEFR_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    دسته‌بندی
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as BookCategory)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {BOOK_CATEGORY_LABELS[c]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    تعداد صفحه
                  </label>
                  <Input
                    type="number"
                    min={1}
                    placeholder="120"
                    value={pagesCount}
                    onChange={(e) => setPagesCount(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    وضعیت
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as BookStatus)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="published">منتشرشده</option>
                    <option value="draft">پیش‌نویس</option>
                  </select>
                </div>
              </div>

              {/* 3 File Pickers: PDF File, Cover Image, Optional Audio */}
              <div className="grid gap-3 md:grid-cols-3">
                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                  <label className="flex items-center gap-1.5 text-xs font-medium">
                    <FileText className="size-3.5 text-primary" />
                    فایل کتاب (PDF / EPUB) *
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.epub,.zip"
                    onChange={(e) => handleUpload(e, "file")}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={uploadingFile}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full gap-1.5"
                  >
                    {uploadingFile ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploadingFile
                      ? "در حال آپلود..."
                      : fileUrl
                        ? "تغییر فایل کتاب"
                        : "انتخاب فایل کتاب"}
                  </Button>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {fileName ?? "PDF, EPUB, ZIP (تا ۵۰ مگابایت)"}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                  <label className="flex items-center gap-1.5 text-xs font-medium">
                    <ImagePlus className="size-3.5 text-primary" />
                    تصویر جلد کتاب (اختیاری)
                  </label>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(e) => handleUpload(e, "cover")}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                    className="w-full gap-1.5"
                  >
                    {uploadingCover ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="size-3.5" />
                    )}
                    {uploadingCover
                      ? "در حال آپلود..."
                      : coverImageUrl
                        ? "تغییر جلد"
                        : "انتخاب جلد کتاب"}
                  </Button>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {coverName ?? "JPG, PNG, WEBP"}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                  <label className="flex items-center gap-1.5 text-xs font-medium">
                    <Headphones className="size-3.5 text-primary" />
                    فایل صوتی کتاب (اختیاری)
                  </label>
                  <input
                    ref={audioInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={(e) => handleUpload(e, "audio")}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    disabled={uploadingAudio}
                    onClick={() => audioInputRef.current?.click()}
                    className="w-full gap-1.5"
                  >
                    {uploadingAudio ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Headphones className="size-3.5" />
                    )}
                    {uploadingAudio
                      ? "در حال آپلود..."
                      : audioUrl
                        ? "تغییر صوت"
                        : "انتخاب فایل صوتی"}
                  </Button>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {audioName ?? "MP3 / M4A (اختیاری)"}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  توضیحات کتاب
                </label>
                <textarea
                  rows={3}
                  placeholder="معرفی کوتاه کتاب و اینکه برای چه سطحی مناسب است..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <Button
                type="submit"
                disabled={
                  submitting || uploadingFile || uploadingCover || uploadingAudio
                }
              >
                {submitting
                  ? "در حال ذخیره..."
                  : editingId !== null
                    ? "ذخیره تغییرات کتاب"
                    : "ثبت کتاب در کتابخانه"}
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
              <BookMarked className="size-4 text-primary" />
              لیست کتاب‌های ثبت‌شده ({books.length})
            </CardTitle>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={loadBooks}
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
                placeholder="جستجو در عنوان یا نویسنده..."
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
          {filteredBooks.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              کتابی ثبت نشده است.
            </p>
          ) : (
            filteredBooks.map((book) => {
              const isPublished = book.status === "published";
              const isBusy = actionId === book.id;
              return (
                <div
                  key={book.id}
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
                        {LANGUAGE_LABELS[book.language]}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {book.level}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Download className="size-3" />
                        {book.downloadsCount}
                      </span>
                    </div>
                    <p className="truncate text-sm font-bold">{book.title}</p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {isPublished && (
                      <Button
                        size="xs"
                        variant="outline"
                        render={<Link href={`/books/${book.slug}`} />}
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
                      onClick={() => handleToggleStatus(book)}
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
                      onClick={() => startEdit(book)}
                      className="gap-1"
                    >
                      <Pencil className="size-3.5" />
                      ویرایش
                    </Button>
                    {canDelete &&
                      (confirmDeleteId === book.id ? (
                        <>
                          <Button
                            type="button"
                            size="xs"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => handleDelete(book)}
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
                          onClick={() => setConfirmDeleteId(book.id)}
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
