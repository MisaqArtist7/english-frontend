"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Eye,
  EyeOff,
  Pencil,
  PlusCircle,
  Quote,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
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
  createExpression,
  deleteExpression,
  getManageExpressions,
  updateExpression,
} from "../services/expression.client";
import {
  EXPRESSION_CATEGORY_LABELS,
  type CreateExpressionPayload,
  type ExpressionCategory,
  type ExpressionItem,
  type ExpressionStatus,
  type ExpressionType,
} from "../types/expression.types";

const CATEGORIES = Object.keys(
  EXPRESSION_CATEGORY_LABELS,
) as ExpressionCategory[];

export function ExpressionManager({
  canDelete = false,
}: {
  canDelete?: boolean;
}) {
  const { token } = useAuth();
  const formRef = useRef<HTMLDivElement>(null);

  const [items, setItems] = useState<ExpressionItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [typeFilter, setTypeFilter] = useState<"all" | ExpressionType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [type, setType] = useState<ExpressionType>("idiom");
  const [phrase, setPhrase] = useState("");
  const [meaningFa, setMeaningFa] = useState("");
  const [literalMeaningFa, setLiteralMeaningFa] = useState("");
  const [exampleSentence, setExampleSentence] = useState("");
  const [exampleMeaningFa, setExampleMeaningFa] = useState("");
  const [language, setLanguage] = useState<Language>("english");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [category, setCategory] = useState<ExpressionCategory>("daily");
  const [status, setStatus] = useState<ExpressionStatus>("published");

  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadItems = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const list = await getManageExpressions(token);
      setItems(list);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در دریافت لیست موارد.",
      });
    } finally {
      setLoadingList(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    if (!token) return;
    getManageExpressions(token)
      .then((list) => {
        if (active) setItems(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.phrase.toLowerCase().includes(q) ||
        item.meaningFa.toLowerCase().includes(q)
      );
    });
  }, [items, typeFilter, searchQuery]);

  function resetForm() {
    setEditingId(null);
    setPhrase("");
    setMeaningFa("");
    setLiteralMeaningFa("");
    setExampleSentence("");
    setExampleMeaningFa("");
    setLanguage("english");
    setLevel("B1");
    setCategory("daily");
    setStatus("published");
  }

  function startEdit(item: ExpressionItem) {
    setFeedback(null);
    setEditingId(item.id);
    setType(item.type === "proverb" ? "proverb" : "idiom");
    setPhrase(item.phrase);
    setMeaningFa(item.meaningFa);
    setLiteralMeaningFa(item.literalMeaningFa ?? "");
    setExampleSentence(item.exampleSentence);
    setExampleMeaningFa(item.exampleMeaningFa ?? "");
    setLanguage(item.language);
    setLevel(item.level);
    setCategory((item.category as ExpressionCategory) || "daily");
    setStatus(item.status === "draft" ? "draft" : "published");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);

    const payload: CreateExpressionPayload = {
      type,
      phrase: phrase.trim(),
      meaningFa: meaningFa.trim(),
      exampleSentence: exampleSentence.trim(),
      language,
      level,
      category,
      status,
      ...(literalMeaningFa.trim()
        ? { literalMeaningFa: literalMeaningFa.trim() }
        : {}),
      ...(exampleMeaningFa.trim()
        ? { exampleMeaningFa: exampleMeaningFa.trim() }
        : {}),
    };

    setSubmitting(true);
    try {
      if (editingId !== null) {
        const updated = await updateExpression(editingId, token, payload);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
        setFeedback({
          type: "success",
          message: `«${updated.phrase}» با موفقیت ویرایش شد.`,
        });
      } else {
        const created = await createExpression(token, payload);
        setItems((prev) => [created, ...prev]);
        setFeedback({
          type: "success",
          message: `«${created.phrase}» با موفقیت ثبت شد.`,
        });
      }
      resetForm();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در ذخیره اطلاعات.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(item: ExpressionItem) {
    if (!token) return;
    setActionId(item.id);
    const nextStatus: ExpressionStatus =
      item.status === "published" ? "draft" : "published";
    try {
      const updated = await updateExpression(item.id, token, {
        status: nextStatus,
      });
      setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(item: ExpressionItem) {
    if (!token || !canDelete) return;
    setActionId(item.id);
    try {
      await deleteExpression(item.id, token);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      if (editingId === item.id) resetForm();
      setConfirmDeleteId(null);
      setFeedback({ type: "success", message: `«${item.phrase}» حذف شد.` });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در حذف مورد.",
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
                  ویرایش مورد #{editingId}
                </>
              ) : (
                <>
                  <PlusCircle className="size-4 text-primary" />
                  افزودن اصطلاح یا ضرب‌المثل جدید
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
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نوع *
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ExpressionType)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="idiom">اصطلاح (Idiom)</option>
                    <option value="proverb">ضرب‌المثل (Proverb)</option>
                  </select>
                </div>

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
                    موضوع
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ExpressionCategory)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {EXPRESSION_CATEGORY_LABELS[c]}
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
                    onChange={(e) =>
                      setStatus(e.target.value as ExpressionStatus)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="published">منتشرشده</option>
                    <option value="draft">پیش‌نویس</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    عبارت اصلی (انگلیسی / آلمانی) *
                  </label>
                  <Input
                    required
                    dir="ltr"
                    placeholder={
                      type === "idiom"
                        ? "Break the ice"
                        : "Actions speak louder than words."
                    }
                    value={phrase}
                    onChange={(e) => setPhrase(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    معنی فارسی *
                  </label>
                  <Input
                    required
                    placeholder="یخِ جمع را شکستن؛ شروع کردن مکالمه..."
                    value={meaningFa}
                    onChange={(e) => setMeaningFa(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  {type === "proverb"
                    ? "معادل ضرب‌المثل فارسی (اختیاری)"
                    : "ترجمه تحت‌اللفظی یا نکته (اختیاری)"}
                </label>
                <Input
                  placeholder={
                    type === "proverb"
                      ? "مثلاً: معادل فارسی: دو صد گفته چون نیم کردار نیست"
                      : "مثلاً: تحت‌اللفظی: یخ را شکستن"
                  }
                  value={literalMeaningFa}
                  onChange={(e) => setLiteralMeaningFa(e.target.value)}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    مثال کاربردی در جمله *
                  </label>
                  <Input
                    required
                    dir="ltr"
                    placeholder="He told a joke to break the ice at the meeting."
                    value={exampleSentence}
                    onChange={(e) => setExampleSentence(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    ترجمه فارسی مثال (اختیاری)
                  </label>
                  <Input
                    placeholder="او یک شوخی کرد تا یخ جلسه را بشکند."
                    value={exampleMeaningFa}
                    onChange={(e) => setExampleMeaningFa(e.target.value)}
                  />
                </div>
              </div>

              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "در حال ذخیره..."
                  : editingId !== null
                    ? "ذخیره تغییرات"
                    : type === "idiom"
                      ? "ثبت اصطلاح جدید"
                      : "ثبت ضرب‌المثل جدید"}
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
              <Sparkles className="size-4 text-primary" />
              لیست اصطلاحات و ضرب‌المثل‌ها ({items.length})
            </CardTitle>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={loadItems}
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
                placeholder="جستجو..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-8 text-xs"
              />
            </div>

            <div className="flex gap-1.5">
              {(
                [
                  { id: "all", label: "همه" },
                  { id: "idiom", label: "اصطلاحات" },
                  { id: "proverb", label: "ضرب‌المثل‌ها" },
                ] as const
              ).map((t) => (
                <Button
                  key={t.id}
                  type="button"
                  size="xs"
                  variant={typeFilter === t.id ? "default" : "outline"}
                  onClick={() => setTypeFilter(t.id)}
                >
                  {t.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-2.5">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              موردی ثبت نشده است.
            </p>
          ) : (
            filtered.map((item) => {
              const isPublished = item.status === "published";
              const isBusy = actionId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/25 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="gap-1 text-[11px]">
                        {item.type === "proverb" ? (
                          <Quote className="size-3 text-primary" />
                        ) : (
                          <Sparkles className="size-3 text-primary" />
                        )}
                        {item.type === "proverb" ? "ضرب‌المثل" : "اصطلاح"}
                      </Badge>
                      <Badge
                        variant={isPublished ? "default" : "outline"}
                        className="text-[11px]"
                      >
                        {isPublished ? "منتشرشده" : "پیش‌نویس"}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {item.level}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {LANGUAGE_LABELS[item.language]}
                      </span>
                    </div>
                    <p
                      dir="ltr"
                      className="truncate text-left text-sm font-bold"
                    >
                      {item.phrase}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.meaningFa}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleToggleStatus(item)}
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
                      onClick={() => startEdit(item)}
                      className="gap-1"
                    >
                      <Pencil className="size-3.5" />
                      ویرایش
                    </Button>
                    {canDelete &&
                      (confirmDeleteId === item.id ? (
                        <>
                          <Button
                            type="button"
                            size="xs"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => handleDelete(item)}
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
                          onClick={() => setConfirmDeleteId(item.id)}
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
