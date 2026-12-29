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
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  Globe,
  ImagePlus,
  Layers,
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
import { ApiError, formatToman } from "@/lib/api-client";
import {
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import {
  addCourseLesson,
  createCourse,
  deleteCourse,
  deleteCourseLesson,
  getManageCourses,
  updateCourse,
  uploadCourseMedia,
} from "../services/course.client";
import type {
  CourseStatus,
  CreateCoursePayload,
  ManageCourseItem,
} from "../types/course.types";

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

interface CourseManagerProps {
  canDelete?: boolean;
  onCountChange?: (count: number) => void;
}

export function CourseManager({
  canDelete = false,
  onCountChange,
}: CourseManagerProps) {
  const { token } = useAuth();
  const formRef = useRef<HTMLDivElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const attachmentInputRef = useRef<HTMLInputElement>(null);

  const [courses, setCourses] = useState<ManageCourseItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | CourseStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Course form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [language, setLanguage] = useState<Language>("english");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [status, setStatus] = useState<CourseStatus>("published");
  const [price, setPrice] = useState("1500000");
  const [discountPrice, setDiscountPrice] = useState("");
  const [freeDiscussionBonus, setFreeDiscussionBonus] = useState("1");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [thumbFileName, setThumbFileName] = useState<string | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [description, setDescription] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [showSeo, setShowSeo] = useState(false);

  // Expanded lessons manager per course
  const [expandedCourseId, setExpandedCourseId] = useState<number | null>(null);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonSlug, setLessonSlug] = useState("");
  const [lessonDescription, setLessonDescription] = useState("");
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonVideoName, setLessonVideoName] = useState<string | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [lessonAttachmentUrl, setLessonAttachmentUrl] = useState("");
  const [lessonAttachmentName, setLessonAttachmentName] = useState<
    string | null
  >(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [lessonDuration, setLessonDuration] = useState("15");
  const [lessonFreePreview, setLessonFreePreview] = useState(false);
  const [savingLesson, setSavingLesson] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadCourses = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const list = await getManageCourses(token);
      setCourses(list);
      onCountChange?.(list.length);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "خطا در دریافت لیست دوره‌ها.",
      });
    } finally {
      setLoadingList(false);
    }
  }, [token, onCountChange]);

  useEffect(() => {
    let active = true;
    if (!token) return;

    getManageCourses(token)
      .then((list) => {
        if (!active) return;
        setCourses(list);
        onCountChange?.(list.length);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "خطا در دریافت لیست دوره‌ها.",
        });
      });

    return () => {
      active = false;
    };
  }, [token, onCountChange]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [courses, statusFilter, searchQuery]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setLanguage("english");
    setLevel("B1");
    setStatus("published");
    setPrice("1500000");
    setDiscountPrice("");
    setFreeDiscussionBonus("1");
    setThumbnailUrl("");
    setThumbFileName(null);
    setDescription("");
    setMetaTitle("");
    setMetaDescription("");
    setShowSeo(false);
    if (thumbInputRef.current) thumbInputRef.current.value = "";
  }

  function resetLessonForm() {
    setLessonTitle("");
    setLessonSlug("");
    setLessonDescription("");
    setLessonVideoUrl("");
    setLessonVideoName(null);
    setLessonAttachmentUrl("");
    setLessonAttachmentName(null);
    setLessonDuration("15");
    setLessonFreePreview(false);
    if (videoInputRef.current) videoInputRef.current.value = "";
    if (attachmentInputRef.current) attachmentInputRef.current.value = "";
  }

  function startEdit(course: ManageCourseItem) {
    setFeedback(null);
    setEditingId(course.id);
    setTitle(course.title);
    setSlug(course.slug);
    setLanguage(course.language);
    setLevel(course.level);
    setStatus(
      course.status === "draft" || course.status === "archived"
        ? course.status
        : "published",
    );
    setPrice(String(course.price));
    setDiscountPrice(
      course.discountPrice !== null ? String(course.discountPrice) : "",
    );
    setFreeDiscussionBonus(String(course.freeDiscussionBonus ?? 0));
    setThumbnailUrl(course.thumbnailUrl ?? "");
    setThumbFileName(
      course.thumbnailUrl ? (course.thumbnailUrl.split("/").pop() ?? null) : null,
    );
    setDescription(course.description);
    setMetaTitle(course.metaTitle ?? "");
    setMetaDescription(course.metaDescription ?? "");
    setShowSeo(Boolean(course.metaTitle || course.metaDescription));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleThumbnailSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!token) {
      setFeedback({
        type: "error",
        message: "برای آپلود تصویر ابتدا وارد حساب خود شوید.",
      });
      return;
    }

    setFeedback(null);
    setUploadingThumb(true);
    try {
      const uploaded = await uploadCourseMedia(token, file, "thumbnail");
      setThumbnailUrl(uploaded.url);
      setThumbFileName(file.name);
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
      setUploadingThumb(false);
      e.target.value = "";
    }
  }

  async function handleLessonVideoSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    const objectUrl = URL.createObjectURL(file);
    const videoProbe = document.createElement("video");
    videoProbe.preload = "metadata";
    videoProbe.src = objectUrl;
    videoProbe.onloadedmetadata = () => {
      if (Number.isFinite(videoProbe.duration) && videoProbe.duration > 0) {
        setLessonDuration(
          String(Math.max(1, Math.round(videoProbe.duration / 60))),
        );
      }
      URL.revokeObjectURL(objectUrl);
    };
    videoProbe.onerror = () => URL.revokeObjectURL(objectUrl);

    setFeedback(null);
    setUploadingVideo(true);
    try {
      const uploaded = await uploadCourseMedia(token, file, "video");
      setLessonVideoUrl(uploaded.url);
      setLessonVideoName(file.name);
      setFeedback({
        type: "success",
        message: `ویدیو «${file.name}» با موفقیت آپلود شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در آپلود ویدیو جلسه.",
      });
    } finally {
      setUploadingVideo(false);
      e.target.value = "";
    }
  }

  async function handleLessonAttachmentSelect(
    e: ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    setFeedback(null);
    setUploadingAttachment(true);
    try {
      const uploaded = await uploadCourseMedia(token, file, "attachment");
      setLessonAttachmentUrl(uploaded.url);
      setLessonAttachmentName(file.name);
      setFeedback({
        type: "success",
        message: `فایل جزوه «${file.name}» با موفقیت آپلود شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در آپلود فایل جزوه.",
      });
    } finally {
      setUploadingAttachment(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!token) return;

    const cleanTitle = title.trim();
    const cleanSlug = slug.trim().toLowerCase();
    const cleanDescription = description.trim();
    const numericPrice = Number(price);
    const numericDiscount = discountPrice.trim()
      ? Number(discountPrice)
      : null;

    if (cleanTitle.length < 5) {
      setFeedback({
        type: "error",
        message: "عنوان دوره باید حداقل ۵ کاراکتر باشد.",
      });
      return;
    }
    if (!cleanSlug) {
      setFeedback({
        type: "error",
        message: "نامک دوره معتبر نیست. عنوان معتبری وارد کنید.",
      });
      return;
    }
    if (!isValidHttpUrl(thumbnailUrl.trim())) {
      setFeedback({
        type: "error",
        message: "لطفاً تصویر کاور دوره را انتخاب و آپلود کنید.",
      });
      return;
    }
    if (cleanDescription.length < 20) {
      setFeedback({
        type: "error",
        message: "توضیحات دوره باید حداقل ۲۰ کاراکتر باشد.",
      });
      return;
    }
    if (numericDiscount !== null && numericDiscount >= numericPrice) {
      setFeedback({
        type: "error",
        message: "قیمت با تخفیف باید کمتر از قیمت اصلی دوره باشد.",
      });
      return;
    }

    const payload: CreateCoursePayload = {
      title: cleanTitle,
      slug: cleanSlug,
      description: cleanDescription,
      thumbnailUrl: thumbnailUrl.trim(),
      language,
      level,
      price: numericPrice,
      discountPrice: numericDiscount,
      freeDiscussionBonus: Number(freeDiscussionBonus) || 0,
      status,
      ...(metaTitle.trim() ? { metaTitle: metaTitle.trim() } : {}),
      ...(metaDescription.trim()
        ? { metaDescription: metaDescription.trim() }
        : {}),
    };

    setSubmitting(true);
    try {
      if (editingId !== null) {
        await updateCourse(editingId, token, payload);
        await loadCourses();
        setFeedback({
          type: "success",
          message: `دوره «${cleanTitle}» با موفقیت به‌روزرسانی شد.`,
        });
        resetForm();
      } else {
        await createCourse(token, payload);
        await loadCourses();
        setFeedback({
          type: "success",
          message: `دوره «${cleanTitle}» با موفقیت ثبت شد.`,
        });
        resetForm();
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در ذخیره دوره.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(course: ManageCourseItem) {
    if (!token) return;
    setFeedback(null);
    setActionId(course.id);
    const nextStatus: CourseStatus =
      course.status === "published" ? "draft" : "published";
    try {
      await updateCourse(course.id, token, { status: nextStatus });
      setCourses((prev) =>
        prev.map((c) => (c.id === course.id ? { ...c, status: nextStatus } : c)),
      );
      setFeedback({
        type: "success",
        message:
          nextStatus === "published"
            ? `دوره «${course.title}» منتشر شد.`
            : `دوره «${course.title}» به پیش‌نویس منتقل شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در تغییر وضعیت دوره.",
      });
    } finally {
      setActionId(null);
    }
  }

  async function handleDeleteCourse(course: ManageCourseItem) {
    if (!token || !canDelete) return;
    setFeedback(null);
    setActionId(course.id);
    try {
      await deleteCourse(course.id, token);
      setCourses((prev) => {
        const next = prev.filter((c) => c.id !== course.id);
        onCountChange?.(next.length);
        return next;
      });
      if (editingId === course.id) resetForm();
      if (expandedCourseId === course.id) setExpandedCourseId(null);
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        message: `دوره «${course.title}» حذف شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در حذف دوره.",
      });
    } finally {
      setActionId(null);
    }
  }

  async function handleAddLesson(e: FormEvent, course: ManageCourseItem) {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);

    if (!isValidHttpUrl(lessonVideoUrl.trim())) {
      setFeedback({
        type: "error",
        message: "لطفاً ابتدا فایل ویدیویی جلسه را آپلود کنید.",
      });
      return;
    }

    setSavingLesson(true);
    try {
      const nextSortOrder =
        course.lessons.length > 0
          ? Math.max(...course.lessons.map((l) => l.sortOrder)) + 1
          : 1;

      const created = await addCourseLesson(course.id, token, {
        title: lessonTitle.trim(),
        slug: lessonSlug.trim() || `lesson-${nextSortOrder}`,
        description: lessonDescription.trim() || undefined,
        videoUrl: lessonVideoUrl.trim(),
        attachmentUrl: lessonAttachmentUrl.trim() || undefined,
        isFreePreview: lessonFreePreview,
        sortOrder: nextSortOrder,
        durationMinutes: Math.max(1, Number(lessonDuration) || 10),
      });

      setCourses((prev) =>
        prev.map((c) =>
          c.id === course.id
            ? {
                ...c,
                lessons: [...c.lessons, created],
                lessonsCount: c.lessons.length + 1,
              }
            : c,
        ),
      );
      resetLessonForm();
      setFeedback({
        type: "success",
        message: `جلسه «${created.title}» به دوره اضافه شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در افزودن جلسه.",
      });
    } finally {
      setSavingLesson(false);
    }
  }

  async function handleDeleteLesson(courseId: number, lessonId: number) {
    if (!token) return;
    setFeedback(null);
    try {
      await deleteCourseLesson(lessonId, token);
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId
            ? {
                ...c,
                lessons: c.lessons.filter((l) => l.id !== lessonId),
                lessonsCount: Math.max(0, c.lessons.length - 1),
              }
            : c,
        ),
      );
      setFeedback({ type: "success", message: "جلسه با موفقیت حذف شد." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در حذف جلسه.",
      });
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

      {/* Create / Edit Course Form */}
      <div ref={formRef}>
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              {editingId !== null ? (
                <>
                  <Pencil className="size-4 text-primary" />
                  ویرایش دوره #{editingId}
                </>
              ) : (
                <>
                  <PlusCircle className="size-4 text-primary" />
                  افزودن دوره ویدیویی جدید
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
                    عنوان دوره *
                  </label>
                  <Input
                    required
                    minLength={5}
                    maxLength={200}
                    placeholder="مثلاً: مسترکلاس Speaking آیلتس (نمره ۸+)"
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
                    نامک (Slug — تولید خودکار از عنوان)
                  </label>
                  <Input
                    required
                    disabled
                    tabIndex={-1}
                    dir="ltr"
                    placeholder="ielts-speaking-masterclass"
                    value={slug}
                    className="pointer-events-none caret-transparent select-none bg-muted/60 font-mono text-xs text-muted-foreground disabled:opacity-100"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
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
                    وضعیت
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CourseStatus)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="published">منتشرشده</option>
                    <option value="draft">پیش‌نویس</option>
                    <option value="archived">آرشیوشده</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    قیمت اصلی (تومان) *
                  </label>
                  <Input
                    required
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    قیمت با تخفیف
                  </label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="اختیاری"
                    value={discountPrice}
                    onChange={(e) => setDiscountPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    هدیه Free Discussion
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={freeDiscussionBonus}
                    onChange={(e) => setFreeDiscussionBonus(e.target.value)}
                  />
                </div>
              </div>

              {/* Thumbnail Upload */}
              <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <ImagePlus className="size-3.5 text-primary" />
                    تصویر کاور دوره *
                  </label>
                  {thumbnailUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setThumbnailUrl("");
                        setThumbFileName(null);
                        if (thumbInputRef.current) {
                          thumbInputRef.current.value = "";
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
                  ref={thumbInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleThumbnailSelect}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={uploadingThumb}
                    onClick={() => thumbInputRef.current?.click()}
                    className="gap-1.5"
                  >
                    {uploadingThumb ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {uploadingThumb
                      ? "در حال آپلود..."
                      : thumbnailUrl
                        ? "تغییر تصویر کاور"
                        : "انتخاب تصویر کاور"}
                  </Button>
                  <span className="truncate text-xs text-muted-foreground">
                    {thumbFileName ?? "JPG, PNG, WEBP (حداکثر ۵ مگابایت)"}
                  </span>
                </div>

                {isValidHttpUrl(thumbnailUrl.trim()) && (
                  <div className="pt-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbnailUrl.trim()}
                      alt="پیش‌نمایش کاور دوره"
                      className="h-24 w-44 rounded-lg border border-border object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-muted-foreground">
                    توضیحات کامل دوره *
                  </label>
                  <span className="text-[11px] text-muted-foreground">
                    {description.trim().length} کاراکتر (حداقل ۲۰)
                  </span>
                </div>
                <textarea
                  required
                  minLength={20}
                  rows={4}
                  placeholder="توضیحات جامع درباره سرفصل‌ها، مخاطبان هدف و خروجی این دوره..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm leading-7 outline-none focus:border-primary"
                />
              </div>

              {/* SEO Accordion */}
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
                        placeholder="عنوان سئو دوره"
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
                        placeholder="توضیحات سئو برای گوگل"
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
                  disabled={submitting || uploadingThumb}
                >
                  {submitting
                    ? "در حال ذخیره..."
                    : editingId !== null
                      ? "ذخیره تغییرات دوره"
                      : status === "published"
                        ? "انتشار دوره جدید"
                        : "ذخیره پیش‌نویس دوره"}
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

      {/* Managed Courses List */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="size-4 text-primary" />
              لیست دوره‌های ثبت‌شده ({courses.length})
            </CardTitle>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={loadCourses}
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
                  { id: "archived", label: "آرشیو" },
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
          {loadingList && courses.length === 0 ? (
            <div className="h-28 animate-pulse rounded-xl border border-border bg-muted/40" />
          ) : filteredCourses.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              دوره‌ای با این فیلتر یافت نشد.
            </p>
          ) : (
            filteredCourses.map((course) => {
              const isPublished = course.status === "published";
              const isBusy = actionId === course.id;
              const isExpanded = expandedCourseId === course.id;
              const isConfirmingDelete = confirmDeleteId === course.id;

              return (
                <div
                  key={course.id}
                  className="rounded-xl border border-border bg-muted/25 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={isPublished ? "default" : "outline"}
                          className="text-[11px]"
                        >
                          {isPublished
                            ? "منتشرشده"
                            : course.status === "archived"
                              ? "آرشیوشده"
                              : "پیش‌نویس"}
                        </Badge>
                        <Badge
                          variant="secondary"
                          className="gap-1 text-[11px]"
                        >
                          <Globe className="size-3 text-primary" />
                          {LANGUAGE_LABELS[course.language]}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="font-mono text-[11px]"
                        >
                          {course.level}
                        </Badge>
                        <Badge variant="outline" className="text-[11px]">
                          {formatToman(course.finalPrice)}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Layers className="size-3" />
                          {course.lessons.length} جلسه
                        </span>
                      </div>

                      <p className="truncate text-sm font-bold text-foreground">
                        {course.title}
                      </p>
                      <p
                        dir="ltr"
                        className="truncate text-left font-mono text-[11px] text-muted-foreground"
                      >
                        /courses/{course.slug}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        size="xs"
                        variant={isExpanded ? "default" : "outline"}
                        onClick={() => {
                          resetLessonForm();
                          setExpandedCourseId(isExpanded ? null : course.id);
                        }}
                        className="gap-1"
                      >
                        <Film className="size-3.5" />
                        جلسات ({course.lessons.length})
                      </Button>

                      {isPublished && (
                        <Button
                          size="xs"
                          variant="outline"
                          render={<Link href={`/courses/${course.slug}`} />}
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
                        onClick={() => handleToggleStatus(course)}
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
                        onClick={() => startEdit(course)}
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
                              onClick={() => handleDeleteCourse(course)}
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
                            onClick={() => setConfirmDeleteId(course.id)}
                            className="gap-1"
                          >
                            <Trash2 className="size-3.5" />
                            حذف
                          </Button>
                        ))}
                    </div>
                  </div>

                  {/* Expandable Lessons Manager */}
                  {isExpanded && (
                    <div className="mt-4 space-y-4 border-t border-border pt-4">
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-foreground">
                          جلسات فعلی دوره ({course.lessons.length})
                        </p>
                        {course.lessons.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            هنوز جلسه‌ای برای این دوره ثبت نشده است.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {course.lessons.map((lesson, idx) => (
                              <div
                                key={lesson.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono font-bold text-primary">
                                    #{idx + 1}
                                  </span>
                                  <span className="font-semibold">
                                    {lesson.title}
                                  </span>
                                  {lesson.isFreePreview && (
                                    <Badge
                                      variant="secondary"
                                      className="text-[10px]"
                                    >
                                      پیش‌نمایش رایگان
                                    </Badge>
                                  )}
                                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                                    <Clock className="size-3" />
                                    {lesson.durationMinutes} دقیقه
                                  </span>
                                </div>

                                <Button
                                  type="button"
                                  size="xs"
                                  variant="ghost"
                                  onClick={() =>
                                    handleDeleteLesson(course.id, lesson.id)
                                  }
                                  className="text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="size-3.5" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <form
                        onSubmit={(e) => handleAddLesson(e, course)}
                        className="space-y-3 rounded-xl border border-primary/20 bg-card p-4"
                      >
                        <p className="text-xs font-bold text-primary">
                          + افزودن جلسه جدید به «{course.title}»
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <Input
                            required
                            minLength={3}
                            placeholder="عنوان جلسه (مثلاً: جلسه ۱ — معرفی آزمون)"
                            value={lessonTitle}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLessonTitle(val);
                              setLessonSlug(slugifyText(val));
                            }}
                          />
                          <Input
                            disabled
                            tabIndex={-1}
                            dir="ltr"
                            placeholder="slug-auto-generated"
                            value={lessonSlug}
                            className="pointer-events-none caret-transparent select-none bg-muted/60 font-mono text-xs text-muted-foreground disabled:opacity-100"
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              ref={videoInputRef}
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime,video/x-matroska"
                              onChange={handleLessonVideoSelect}
                              className="hidden"
                            />
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              disabled={uploadingVideo}
                              onClick={() => videoInputRef.current?.click()}
                              className="gap-1.5"
                            >
                              {uploadingVideo ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <Film className="size-3.5" />
                              )}
                              {uploadingVideo
                                ? "در حال آپلود ویدیو..."
                                : lessonVideoUrl
                                  ? "تغییر ویدیو"
                                  : "انتخاب ویدیو جلسه *"}
                            </Button>
                            <span className="truncate text-[11px] text-muted-foreground">
                              {lessonVideoName ?? "MP4 / WEBM"}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              ref={attachmentInputRef}
                              type="file"
                              accept=".pdf,.zip,.docx,.txt"
                              onChange={handleLessonAttachmentSelect}
                              className="hidden"
                            />
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              disabled={uploadingAttachment}
                              onClick={() =>
                                attachmentInputRef.current?.click()
                              }
                              className="gap-1.5"
                            >
                              {uploadingAttachment ? (
                                <Loader2 className="size-3.5 animate-spin" />
                              ) : (
                                <FileText className="size-3.5" />
                              )}
                              {uploadingAttachment
                                ? "در حال آپلود جزوه..."
                                : lessonAttachmentUrl
                                  ? "تغییر جزوه"
                                  : "انتخاب فایل جزوه (اختیاری)"}
                            </Button>
                            <span className="truncate text-[11px] text-muted-foreground">
                              {lessonAttachmentName ?? "PDF / ZIP"}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex items-center gap-2">
                            <label className="text-xs text-muted-foreground">
                              مدت (دقیقه):
                            </label>
                            <Input
                              type="number"
                              min={1}
                              value={lessonDuration}
                              onChange={(e) =>
                                setLessonDuration(e.target.value)
                              }
                              className="h-8 w-20 text-xs"
                            />
                          </div>

                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
                            <input
                              type="checkbox"
                              checked={lessonFreePreview}
                              onChange={(e) =>
                                setLessonFreePreview(e.target.checked)
                              }
                              className="size-4 rounded border-input accent-primary"
                            />
                            پیش‌نمایش رایگان برای همه کاربران
                          </label>
                        </div>

                        <Input
                          placeholder="توضیح کوتاه جلسه (اختیاری)..."
                          value={lessonDescription}
                          onChange={(e) => setLessonDescription(e.target.value)}
                        />

                        <Button
                          type="submit"
                          size="sm"
                          disabled={
                            savingLesson ||
                            uploadingVideo ||
                            uploadingAttachment
                          }
                        >
                          {savingLesson ? "در حال ثبت جلسه..." : "افزودن جلسه"}
                        </Button>
                      </form>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
