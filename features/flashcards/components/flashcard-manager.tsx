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
  Layers,
  Pencil,
  Plus,
  PlusCircle,
  RefreshCw,
  Search,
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
  createFlashcard,
  deleteFlashcard,
  getManageFlashcards,
  updateFlashcard,
} from "../services/flashcard.client";
import {
  FLASHCARD_CATEGORY_LABELS,
  PART_OF_SPEECH_LABELS,
  type CreateFlashcardPayload,
  type FlashcardCategory,
  type FlashcardExample,
  type FlashcardItem,
  type FlashcardStatus,
  type PartOfSpeech,
} from "../types/flashcard.types";

const CATEGORIES = Object.keys(
  FLASHCARD_CATEGORY_LABELS,
) as FlashcardCategory[];
const PARTS = Object.keys(PART_OF_SPEECH_LABELS) as PartOfSpeech[];

export function FlashcardManager({
  canDelete = false,
}: {
  canDelete?: boolean;
}) {
  const { token } = useAuth();
  const formRef = useRef<HTMLDivElement>(null);

  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | FlashcardStatus>(
    "all",
  );

  // Form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [word, setWord] = useState("");
  const [phonetic, setPhonetic] = useState("");
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>("adjective");
  const [meaningFa, setMeaningFa] = useState("");
  const [language, setLanguage] = useState<Language>("english");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [category, setCategory] = useState<FlashcardCategory>("daily");
  const [status, setStatus] = useState<FlashcardStatus>("published");
  const [examples, setExamples] = useState<FlashcardExample[]>([
    { sentence: "", translationFa: "" },
    { sentence: "", translationFa: "" },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [actionId, setActionId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadCards = useCallback(async () => {
    if (!token) return;
    setLoadingList(true);
    try {
      const list = await getManageFlashcards(token);
      setCards(list);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "خطا در دریافت لیست فلش‌کارت‌ها.",
      });
    } finally {
      setLoadingList(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    if (!token) return;
    getManageFlashcards(token)
      .then((list) => {
        if (active) setCards(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cards.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.word.toLowerCase().includes(q) ||
        c.meaningFa.toLowerCase().includes(q)
      );
    });
  }, [cards, searchQuery, statusFilter]);

  function resetForm() {
    setEditingId(null);
    setWord("");
    setPhonetic("");
    setPartOfSpeech("adjective");
    setMeaningFa("");
    setLanguage("english");
    setLevel("B1");
    setCategory("daily");
    setStatus("published");
    setExamples([
      { sentence: "", translationFa: "" },
      { sentence: "", translationFa: "" },
    ]);
  }

  function startEdit(card: FlashcardItem) {
    setFeedback(null);
    setEditingId(card.id);
    setWord(card.word);
    setPhonetic(card.phonetic ?? "");
    setPartOfSpeech((card.partOfSpeech as PartOfSpeech) || "adjective");
    setMeaningFa(card.meaningFa);
    setLanguage(card.language);
    setLevel(card.level);
    setCategory((card.category as FlashcardCategory) || "daily");
    setStatus(card.status === "draft" ? "draft" : "published");
    setExamples(
      Array.isArray(card.examples) && card.examples.length > 0
        ? card.examples.map((ex) => ({
            sentence: ex.sentence ?? "",
            translationFa: ex.translationFa ?? "",
          }))
        : [{ sentence: "", translationFa: "" }],
    );
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function updateExample(
    index: number,
    field: "sentence" | "translationFa",
    value: string,
  ) {
    setExamples((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  }

  function addExampleRow() {
    setExamples((prev) => [...prev, { sentence: "", translationFa: "" }]);
  }

  function removeExampleRow(index: number) {
    setExamples((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== index),
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFeedback(null);

    const validExamples = examples
      .map((ex) => ({
        sentence: ex.sentence.trim(),
        translationFa: ex.translationFa.trim(),
      }))
      .filter((ex) => ex.sentence.length >= 3 && ex.translationFa.length >= 2);

    if (validExamples.length === 0) {
      setFeedback({
        type: "error",
        message: "لطفاً حداقل یک جمله مثال همراه با ترجمه فارسی وارد کنید.",
      });
      return;
    }

    const payload: CreateFlashcardPayload = {
      word: word.trim(),
      meaningFa: meaningFa.trim(),
      examples: validExamples,
      partOfSpeech,
      language,
      level,
      category,
      status,
      ...(phonetic.trim() ? { phonetic: phonetic.trim() } : {}),
    };

    setSubmitting(true);
    try {
      if (editingId !== null) {
        const updated = await updateFlashcard(editingId, token, payload);
        setCards((prev) =>
          prev.map((c) => (c.id === editingId ? updated : c)),
        );
        setFeedback({
          type: "success",
          message: `فلش‌کارت «${updated.word}» ویرایش شد.`,
        });
      } else {
        const created = await createFlashcard(token, payload);
        setCards((prev) => [created, ...prev]);
        setFeedback({
          type: "success",
          message: `فلش‌کارت «${created.word}» ثبت شد.`,
        });
      }
      resetForm();
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "خطا در ذخیره فلش‌کارت.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(card: FlashcardItem) {
    if (!token) return;
    setActionId(card.id);
    const nextStatus: FlashcardStatus =
      card.status === "published" ? "draft" : "published";
    try {
      const updated = await updateFlashcard(card.id, token, {
        status: nextStatus,
      });
      setCards((prev) => prev.map((c) => (c.id === card.id ? updated : c)));
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(card: FlashcardItem) {
    if (!token || !canDelete) return;
    setActionId(card.id);
    try {
      await deleteFlashcard(card.id, token);
      setCards((prev) => prev.filter((c) => c.id !== card.id));
      if (editingId === card.id) resetForm();
      setConfirmDeleteId(null);
      setFeedback({
        type: "success",
        message: `فلش‌کارت «${card.word}» حذف شد.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "خطا در حذف کارت.",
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
                  ویرایش فلش‌کارت #{editingId}
                </>
              ) : (
                <>
                  <PlusCircle className="size-4 text-primary" />
                  افزودن فلش‌کارت جدید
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
                    کلمه / عبارت (روی کارت) *
                  </label>
                  <Input
                    required
                    dir="ltr"
                    placeholder="Resilient"
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    تلفظ فونتیک (اختیاری)
                  </label>
                  <Input
                    dir="ltr"
                    placeholder="/rɪˈzɪl.jənt/"
                    value={phonetic}
                    onChange={(e) => setPhonetic(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    معنی فارسی (پشت کارت) *
                  </label>
                  <Input
                    required
                    placeholder="تاب‌آور، مقاوم در برابر سختی‌ها"
                    value={meaningFa}
                    onChange={(e) => setMeaningFa(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    نقش کلمه
                  </label>
                  <select
                    value={partOfSpeech}
                    onChange={(e) =>
                      setPartOfSpeech(e.target.value as PartOfSpeech)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {PARTS.map((p) => (
                      <option key={p} value={p}>
                        {PART_OF_SPEECH_LABELS[p]}
                      </option>
                    ))}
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
                      setCategory(e.target.value as FlashcardCategory)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {FLASHCARD_CATEGORY_LABELS[c]}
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
                      setStatus(e.target.value as FlashcardStatus)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="published">منتشرشده</option>
                    <option value="draft">پیش‌نویس</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Example Sentences */}
              <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-4">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-foreground">
                    جملات مثال پشت کارت (هر مثال با ترجمه فارسی) *
                  </label>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={addExampleRow}
                    className="gap-1"
                  >
                    <Plus className="size-3.5" />
                    افزودن مثال
                  </Button>
                </div>

                <div className="space-y-2.5">
                  {examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="grid items-center gap-2 sm:grid-cols-12"
                    >
                      <Input
                        dir="ltr"
                        placeholder={`مثال ${idx + 1} (انگلیسی / آلمانی)`}
                        value={ex.sentence}
                        onChange={(e) =>
                          updateExample(idx, "sentence", e.target.value)
                        }
                        className="sm:col-span-6"
                      />
                      <Input
                        placeholder={`ترجمه فارسی مثال ${idx + 1}`}
                        value={ex.translationFa}
                        onChange={(e) =>
                          updateExample(idx, "translationFa", e.target.value)
                        }
                        className="sm:col-span-5"
                      />
                      <div className="flex justify-end sm:col-span-1">
                        {examples.length > 1 && (
                          <Button
                            type="button"
                            size="xs"
                            variant="ghost"
                            onClick={() => removeExampleRow(idx)}
                            className="text-destructive"
                          >
                            <X className="size-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "در حال ذخیره..."
                  : editingId !== null
                    ? "ذخیره تغییرات کارت"
                    : "ثبت فلش‌کارت جدید"}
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
              <Layers className="size-4 text-primary" />
              لیست فلش‌کارت‌های ثبت‌شده ({cards.length})
            </CardTitle>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={loadCards}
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
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              فلش‌کارتی ثبت نشده است.
            </p>
          ) : (
            filtered.map((card) => {
              const isPublished = card.status === "published";
              const isBusy = actionId === card.id;
              return (
                <div
                  key={card.id}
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
                      <Badge variant="outline" className="font-mono text-[11px]">
                        {card.level}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground">
                        {LANGUAGE_LABELS[card.language]} •{" "}
                        {Array.isArray(card.examples) ? card.examples.length : 0}{" "}
                        مثال
                      </span>
                    </div>
                    <p dir="ltr" className="truncate text-left text-sm font-bold">
                      {card.word}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {card.meaningFa}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => handleToggleStatus(card)}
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
                      onClick={() => startEdit(card)}
                      className="gap-1"
                    >
                      <Pencil className="size-3.5" />
                      ویرایش
                    </Button>
                    {canDelete &&
                      (confirmDeleteId === card.id ? (
                        <>
                          <Button
                            type="button"
                            size="xs"
                            variant="destructive"
                            disabled={isBusy}
                            onClick={() => handleDelete(card)}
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
                          onClick={() => setConfirmDeleteId(card.id)}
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
