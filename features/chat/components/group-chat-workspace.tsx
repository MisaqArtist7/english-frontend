"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  Globe,
  Hash,
  Loader2,
  LogIn,
  MessageCircle,
  Pencil,
  Pin,
  Reply,
  Send,
  ShieldCheck,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { LANGUAGE_LABELS, type Language } from "@/types/common";
import {
  deleteChatMessage,
  getChatRooms,
  getRoomMessages,
  sendRoomMessage,
  updateChatRoomTopic,
} from "../services/chat.client";
import type { ChatMessageItem, ChatRoomItem } from "../types/chat.types";

const POLL_INTERVAL_MS = 3500;

function formatMessageTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? "U") + (parts[1]?.[0] ?? "");
}

export function GroupChatWorkspace() {
  const { user, token } = useAuth();

  const [rooms, setRooms] = useState<ChatRoomItem[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<ChatMessageItem | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Admin/Instructor daily topic editing
  const [editingTopic, setEditingTopic] = useState(false);
  const [topicDraft, setTopicDraft] = useState("");
  const [savingTopic, setSavingTopic] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const latestIdRef = useRef<number>(0);

  const isPrivileged = Boolean(
    user?.roles.includes("admin") || user?.roles.includes("instructor"),
  );

  const activeRoom = useMemo(
    () => rooms.find((r) => r.slug === activeSlug) ?? rooms[0] ?? null,
    [rooms, activeSlug],
  );

  // Load rooms on mount
  useEffect(() => {
    let active = true;
    getChatRooms()
      .then((list) => {
        if (!active) return;
        setRooms(list);
        if (list.length > 0) {
          setActiveSlug(list[0].slug);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "خطا در اتصال به اتاق‌های گفتگو (مطمئن شوید مایگریشن دیتابیس اجرا شده است).",
        );
      })
      .finally(() => {
        if (active) setLoadingRooms(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Load initial messages & poll incrementally when active room changes
  useEffect(() => {
    if (!activeRoom) return;
    let active = true;
    const slug = activeRoom.slug;

    latestIdRef.current = 0;

    const timer = setTimeout(() => {
      if (!active) return;
      setLoadingMessages(true);
      setReplyTo(null);
      setEditingTopic(false);

      getRoomMessages(slug, { limit: 60 })
        .then((list) => {
          if (!active) return;
          setMessages(list);
          latestIdRef.current = list.length > 0 ? list[list.length - 1].id : 0;
          setTimeout(() => {
            bottomRef.current?.scrollIntoView({ behavior: "auto" });
          }, 50);
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingMessages(false);
        });
    }, 0);

    const interval = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const afterId = latestIdRef.current;

      getRoomMessages(slug, afterId > 0 ? { afterId, limit: 50 } : { limit: 60 })
        .then((incoming) => {
          if (!active || incoming.length === 0) return;
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const fresh = incoming.filter((m) => !existingIds.has(m.id));
            if (fresh.length === 0) return prev;
            const merged = [...prev, ...fresh];
            latestIdRef.current = merged[merged.length - 1].id;
            setTimeout(() => {
              bottomRef.current?.scrollIntoView({ behavior: "smooth" });
            }, 50);
            return merged;
          });
        })
        .catch(() => {});
    }, POLL_INTERVAL_MS);

    return () => {
      active = false;
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [activeRoom]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!activeRoom || !token || !draft.trim() || sending) return;

    setError(null);
    setSending(true);
    try {
      const created = await sendRoomMessage(activeRoom.slug, token, {
        body: draft.trim(),
        replyToId: replyTo?.id,
      });
      setMessages((prev) => {
        if (prev.some((m) => m.id === created.id)) return prev;
        latestIdRef.current = Math.max(latestIdRef.current, created.id);
        return [...prev, created];
      });
      setDraft("");
      setReplyTo(null);
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 40);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "خطا در ارسال پیام.",
      );
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(messageId: number) {
    if (!token) return;
    try {
      await deleteChatMessage(messageId, token);
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در حذف پیام.");
    }
  }

  async function handleSaveTopic() {
    if (!activeRoom || !token) return;
    setSavingTopic(true);
    try {
      const updated = await updateChatRoomTopic(
        activeRoom.id,
        token,
        topicDraft.trim(),
      );
      setRooms((prev) =>
        prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)),
      );
      setEditingTopic(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "خطا در ذخیره موضوع.");
    } finally {
      setSavingTopic(false);
    }
  }

  function speakMessage(text: string, lang: Language) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "german" ? "de-DE" : "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
          {error}
        </div>
      )}

      <div className="grid h-[calc(100vh-11.5rem)] min-h-[560px] overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-12">
        {/* Rooms Sidebar */}
        <aside className="flex flex-col border-b border-border bg-muted/20 lg:col-span-4 lg:border-b-0 lg:border-l xl:col-span-3">
          <div className="border-b border-border px-4 py-4">
            <h1 className="flex items-center gap-2 text-base font-black text-foreground">
              <MessageCircle className="size-5 text-primary" />
              اتاق‌های تمرین زبان
            </h1>
            <p className="mt-1 text-xs text-muted-foreground">
              با زبان‌آموزان هم‌سطح خودت به انگلیسی و آلمانی چت کن!
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
            {loadingRooms ? (
              <div className="space-y-2 p-2">
                <div className="h-14 animate-pulse rounded-2xl bg-muted/60" />
                <div className="h-14 animate-pulse rounded-2xl bg-muted/60" />
              </div>
            ) : (
              rooms.map((room) => {
                const isActive = activeRoom?.id === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveSlug(room.slug)}
                    className={cn(
                      "flex shrink-0 items-start gap-3 rounded-2xl border p-3 text-right transition-all lg:w-full",
                      isActive
                        ? "border-primary/40 bg-primary/10 shadow-2xs"
                        : "border-transparent bg-card/60 hover:border-border hover:bg-card",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary",
                      )}
                    >
                      <Hash className="size-4" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="truncate text-xs font-extrabold text-foreground sm:text-sm">
                        {room.title}
                      </p>
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="h-5 px-1.5 font-mono text-[10px]"
                        >
                          {room.level}
                        </Badge>
                        <span className="text-[11px] text-muted-foreground">
                          {LANGUAGE_LABELS[room.language]}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Chat Area */}
        <section className="flex min-h-0 flex-col lg:col-span-8 xl:col-span-9">
          {activeRoom ? (
            <>
              {/* Room Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-5 py-3.5">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold text-foreground sm:text-base">
                      {activeRoom.title}
                    </h2>
                    <Badge variant="secondary" className="gap-1 text-[11px]">
                      <Globe className="size-3 text-primary" />
                      {LANGUAGE_LABELS[activeRoom.language]}
                    </Badge>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      {activeRoom.level}
                    </Badge>
                  </div>
                  {activeRoom.description && (
                    <p className="text-xs text-muted-foreground">
                      {activeRoom.description}
                    </p>
                  )}
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-3 py-1 text-[11px] font-semibold text-success">
                  <span className="size-2 animate-pulse rounded-full bg-success" />
                  زنده
                </span>
              </div>

              {/* Pinned Daily Topic */}
              <div className="border-b border-primary/15 bg-primary/6 px-5 py-2.5">
                {editingTopic ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      dir="auto"
                      value={topicDraft}
                      onChange={(e) => setTopicDraft(e.target.value)}
                      placeholder="موضوع روزانه اتاق..."
                      className="h-8 flex-1 text-xs"
                    />
                    <Button
                      type="button"
                      size="xs"
                      disabled={savingTopic}
                      onClick={handleSaveTopic}
                      className="gap-1"
                    >
                      <Check className="size-3.5" />
                      ذخیره
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={() => setEditingTopic(false)}
                    >
                      لغو
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <Pin className="size-3.5 shrink-0 text-primary" />
                      <span className="shrink-0 font-bold text-primary">
                        موضوع امروز:
                      </span>
                      <span
                        dir="auto"
                        className="truncate font-medium text-foreground"
                      >
                        {activeRoom.dailyTopic ??
                          "آزادانه به زبان هدف گفت‌وگو کنید!"}
                      </span>
                    </div>
                    {isPrivileged && (
                      <button
                        type="button"
                        onClick={() => {
                          setTopicDraft(activeRoom.dailyTopic ?? "");
                          setEditingTopic(true);
                        }}
                        className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                      >
                        <Pencil className="size-3" />
                        تغییر موضوع
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Messages Feed */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-muted/15 px-4 py-5 sm:px-6">
                {loadingMessages ? (
                  <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                    <Loader2 className="ml-2 size-4 animate-spin text-primary" />
                    در حال بارگذاری پیام‌ها...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                    <MessageCircle className="size-10 text-primary/40" />
                    <p className="text-sm font-bold text-foreground">
                      هنوز پیامی در این اتاق ارسال نشده!
                    </p>
                    <p className="text-xs text-muted-foreground">
                      اولین نفر باش و به{" "}
                      {LANGUAGE_LABELS[activeRoom.language]} سلام کن.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = user?.id === msg.user.id;
                    const isStaff =
                      msg.user.roles.includes("admin") ||
                      msg.user.roles.includes("instructor");
                    const canDelete = isMine || isPrivileged;

                    return (
                      <div
                        key={msg.id}
                        className={cn(
                          "group flex items-end gap-2.5",
                          isMine ? "flex-row" : "flex-row-reverse",
                        )}
                      >
                        {/* Avatar */}
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                            isMine
                              ? "bg-primary text-primary-foreground"
                              : "bg-secondary text-secondary-foreground",
                          )}
                        >
                          {getInitials(msg.user.fullName)}
                        </span>

                        {/* Bubble */}
                        <div
                          className={cn(
                            "max-w-[82%] space-y-1.5 rounded-2xl px-4 py-2.5 shadow-2xs sm:max-w-[70%]",
                            isMine
                              ? "rounded-br-sm bg-primary text-primary-foreground"
                              : "rounded-bl-sm border border-border bg-card text-foreground",
                          )}
                        >
                          {/* Sender + Time */}
                          <div className="flex items-center justify-between gap-3 text-[11px]">
                            <span className="inline-flex items-center gap-1 font-bold">
                              {msg.user.fullName}
                              {isStaff && (
                                <ShieldCheck
                                  className={cn(
                                    "size-3.5",
                                    isMine
                                      ? "text-primary-foreground"
                                      : "text-primary",
                                  )}
                                />
                              )}
                            </span>
                            <span
                              className={cn(
                                "text-[10px]",
                                isMine
                                  ? "text-primary-foreground/75"
                                  : "text-muted-foreground",
                              )}
                            >
                              {formatMessageTime(msg.createdAt)}
                            </span>
                          </div>

                          {/* Reply Quote */}
                          {msg.replyTo && (
                            <div
                              className={cn(
                                "rounded-xl border-r-2 px-2.5 py-1.5 text-[11px]",
                                isMine
                                  ? "border-primary-foreground/60 bg-black/15 text-primary-foreground/90"
                                  : "border-primary bg-muted/60 text-muted-foreground",
                              )}
                            >
                              <p className="font-bold">
                                {msg.replyTo.userFullName}
                              </p>
                              <p dir="auto" className="line-clamp-1">
                                {msg.replyTo.body}
                              </p>
                            </div>
                          )}

                          {/* Message Body */}
                          <p
                            dir="auto"
                            className="whitespace-pre-wrap text-sm leading-6 break-words"
                          >
                            {msg.body}
                          </p>
                        </div>

                        {/* Quick Hover Actions (Speak / Reply / Delete) */}
                        <div className="flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() =>
                              speakMessage(msg.body, activeRoom.language)
                            }
                            title="پخش تلفظ"
                            className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-primary"
                          >
                            <Volume2 className="size-3.5" />
                          </button>

                          {user && (
                            <button
                              type="button"
                              onClick={() => setReplyTo(msg)}
                              title="پاسخ"
                              className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-primary"
                            >
                              <Reply className="size-3.5" />
                            </button>
                          )}

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(msg.id)}
                              title="حذف پیام"
                              className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Composer */}
              <div className="border-t border-border bg-card p-3 sm:p-4">
                {user && token ? (
                  <form onSubmit={handleSend} className="space-y-2">
                    {replyTo && (
                      <div className="flex items-center justify-between gap-2 rounded-xl border border-primary/25 bg-primary/8 px-3 py-1.5 text-xs">
                        <div className="min-w-0">
                          <span className="font-bold text-primary">
                            پاسخ به {replyTo.user.fullName}:{" "}
                          </span>
                          <span dir="auto" className="truncate text-muted-foreground">
                            {replyTo.body}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setReplyTo(null)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Input
                        dir="auto"
                        maxLength={1000}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={
                          activeRoom.language === "german"
                            ? "Schreib eine Nachricht auf Deutsch..."
                            : "Type your message in English..."
                        }
                        className="h-11 rounded-full px-4 text-sm"
                      />
                      <Button
                        type="submit"
                        disabled={sending || !draft.trim()}
                        className="h-11 gap-1.5 rounded-full px-5"
                      >
                        {sending ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Send className="size-4" />
                        )}
                        ارسال
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/6 px-4 py-3 text-xs">
                    <span className="font-medium text-foreground">
                      برای ارسال پیام و تمرین مکالمه در گروه، ابتدا وارد حساب
                      کاربری شوید.
                    </span>
                    <Button
                      size="sm"
                      render={<Link href="/auth/login" />}
                      className="gap-1.5 rounded-full"
                    >
                      <LogIn className="size-3.5" />
                      ورود / ثبت‌نام
                    </Button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              اتاقی انتخاب نشده است.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
