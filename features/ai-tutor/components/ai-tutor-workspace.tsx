"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import {
  Bot,
  Globe,
  LogIn,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/features/auth";
import { cn } from "@/lib/utils";
import {
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import { AI_SCENARIOS, type AiScenario } from "../types/ai-tutor.types";

function getMessageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

function renderInlineMarkdown(line: string) {
  const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("`") && token.endsWith("`")) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="mx-0.5 inline-block rounded bg-muted px-1.5 py-0.5 font-mono text-[12px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function FormattedLines({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n").filter((line) => line.trim().length > 0);
  return (
    <div className={cn("space-y-1.5", className)}>
      {lines.map((line, idx) => (
        <p key={idx} dir="auto" className="leading-7">
          {renderInlineMarkdown(line)}
        </p>
      ))}
    </div>
  );
}

function AssistantMessageBody({ text }: { text: string }) {
  const marker = "**💡 اصلاح و نکته:**";
  const markerIdx = text.indexOf(marker);

  if (markerIdx === -1) {
    return <FormattedLines text={text} className="text-sm" />;
  }

  const mainPart = text.slice(0, markerIdx).trim();
  const correctionPart = text.slice(markerIdx + marker.length).trim();

  return (
    <div className="space-y-3">
      {mainPart && <FormattedLines text={mainPart} className="text-sm" />}
      {correctionPart && (
        <div
          dir="rtl"
          className="rounded-xl border border-primary/25 bg-primary/8 px-3.5 py-2.5 text-right text-xs text-foreground"
        >
          <p className="mb-1.5 font-bold text-primary">💡 اصلاح و نکته:</p>
          <FormattedLines text={correctionPart} className="text-xs" />
        </div>
      )}
    </div>
  );
}

export function AiTutorWorkspace() {
  const { user, token, isLoading } = useAuth();
  const [language, setLanguage] = useState<Language>("english");
  const [level, setLevel] = useState<CefrLevel>("B1");
  const [scenario, setScenario] = useState<AiScenario>("general_chat");
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: `${siteConfig.apiBaseUrl}/ai/chat`,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: { language, level, scenario },
        prepareSendMessagesRequest: ({ messages, body, headers }) => ({
          body: {
            ...body,
            messages: messages.slice(-20),
          },
          headers,
        }),
      }),
    [language, level, scenario, token],
  );

  const { messages, sendMessage, setMessages, status, stop, error } = useChat({
    transport,
  });

  const isBusy = status === "submitted" || status === "streaming";
  const activeScenario =
    AI_SCENARIOS.find((item) => item.id === scenario) ?? AI_SCENARIOS[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status]);

  function handleSendText(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isBusy || !token) return;
    setInput("");
    void sendMessage({ text: trimmed });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    handleSendText(input);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendText(input);
    }
  }

  function handleReset() {
    stop();
    setMessages([]);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" />
            مربی هوش مصنوعی وکالین (AI Tutor)
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            تمرین مکالمه و Writing با مربی هوشمند
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            به انگلیسی یا آلمانی گفتگو کنید؛ مربی هوشمند پاسخ طبیعی متناسب با
            سطح شما می‌دهد و غلط‌های گرامری را به فارسی اصلاح می‌کند.
          </p>
        </div>

        <Badge variant="outline" className="w-fit gap-1.5 px-3 py-1.5 text-xs">
          <Bot className="size-3.5 text-primary" />
          سقف استفاده: ۲۰ پیام در ساعت
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Settings Sidebar */}
        <aside className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-bold">
                <Globe className="size-4 text-primary" />
                تنظیمات تمرین
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  زبان تمرین
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(["english", "german"] as const).map((lang) => (
                    <Button
                      key={lang}
                      type="button"
                      size="sm"
                      variant={language === lang ? "default" : "outline"}
                      onClick={() => setLanguage(lang)}
                    >
                      {LANGUAGE_LABELS[lang]}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  سطح CEFR
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {CEFR_LEVELS.map((lvl) => (
                    <Button
                      key={lvl}
                      type="button"
                      size="xs"
                      variant={level === lvl ? "default" : "outline"}
                      onClick={() => setLevel(lvl)}
                      className="font-mono"
                    >
                      {lvl}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-muted-foreground">
                  سناریوی تمرین
                </span>
                <div className="space-y-2">
                  {AI_SCENARIOS.map((item) => {
                    const selected = scenario === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScenario(item.id)}
                        className={cn(
                          "w-full rounded-xl border p-3 text-right transition-all",
                          selected
                            ? "border-primary bg-primary/10 shadow-2xs"
                            : "border-border bg-card hover:border-primary/40 hover:bg-muted/40",
                        )}
                      >
                        <p className="text-xs font-bold text-foreground">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                          {item.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {messages.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="w-full gap-1.5"
                >
                  <RotateCcw className="size-3.5" />
                  شروع مکالمه جدید
                </Button>
              )}
            </CardContent>
          </Card>
        </aside>

        {/* Main Chat Surface */}
        <section className="lg:col-span-8">
          <Card className="flex h-[640px] flex-col overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border bg-muted/30 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Bot className="size-5" />
                </span>
                <div>
                  <CardTitle className="text-sm font-bold">
                    {activeScenario.title}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {LANGUAGE_LABELS[language]} • سطح{" "}
                    <span className="font-mono font-semibold">{level}</span>
                  </p>
                </div>
              </div>

              {isBusy && (
                <Badge variant="secondary" className="gap-1.5">
                  <span className="size-2 animate-pulse rounded-full bg-primary" />
                  در حال پاسخ‌گویی...
                </Badge>
              )}
            </CardHeader>

            {!isLoading && !user ? (
              <CardContent className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <LogIn className="size-7" />
                </span>
                <div className="max-w-sm space-y-1.5">
                  <h2 className="text-base font-bold">
                    برای گفتگو با مربی هوش مصنوعی وارد شوید
                  </h2>
                  <p className="text-xs leading-6 text-muted-foreground">
                    استفاده از مربی هوشمند وکالین برای اعضای ثبت‌نام‌شده فعال
                    است. با شماره موبایل خود وارد شوید و تمرین را شروع کنید.
                  </p>
                </div>
                <Button render={<Link href="/auth/login" />} className="gap-2">
                  <LogIn className="size-4" />
                  ورود / ثبت‌نام
                </Button>
              </CardContent>
            ) : (
              <>
                <div
                  ref={scrollRef}
                  className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
                >
                  {messages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
                      <div className="space-y-1.5">
                        <p className="text-sm font-bold text-foreground">
                          آماده‌اید تمرین {LANGUAGE_LABELS[language]} را شروع
                          کنیم؟
                        </p>
                        <p className="text-xs text-muted-foreground">
                          یکی از جملات زیر را انتخاب کنید یا پیام خودتان را
                          بنویسید:
                        </p>
                      </div>

                      <div className="grid w-full max-w-xl gap-2.5">
                        {activeScenario.starters[language].map(
                          (starter, idx) => (
                            <button
                              key={idx}
                              type="button"
                              dir="ltr"
                              onClick={() => handleSendText(starter)}
                              className="rounded-xl border border-border bg-muted/40 px-4 py-3 text-left text-xs text-foreground transition-all hover:border-primary/50 hover:bg-primary/8"
                            >
                              {starter}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isUser = msg.role === "user";
                      const text = getMessageText(msg);

                      return (
                        <div
                          key={msg.id}
                          className={cn(
                            "flex items-start gap-2.5",
                            isUser ? "flex-row" : "flex-row-reverse",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-xl",
                              isUser
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-secondary-foreground",
                            )}
                          >
                            {isUser ? (
                              <User className="size-4" />
                            ) : (
                              <Bot className="size-4" />
                            )}
                          </span>

                          <div
                            className={cn(
                              "max-w-[85%] rounded-2xl px-4 py-3 shadow-2xs",
                              isUser
                                ? "bg-primary text-primary-foreground"
                                : "border border-border bg-card text-card-foreground",
                            )}
                          >
                            {isUser ? (
                              <p
                                dir="auto"
                                className="whitespace-pre-wrap text-sm leading-7"
                              >
                                {text}
                              </p>
                            ) : (
                              <AssistantMessageBody text={text} />
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {error && (
                  <div className="mx-4 mb-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
                    {(() => {
                      try {
                        const parsed = JSON.parse(error.message) as {
                          message?: string;
                        };
                        return parsed.message ?? error.message;
                      } catch {
                        return (
                          error.message ||
                          "خطایی در ارتباط با سرویس هوش مصنوعی رخ داد."
                        );
                      }
                    })()}
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="border-t border-border bg-muted/20 p-3 sm:p-4"
                >
                  <div className="flex items-end gap-2">
                    <textarea
                      rows={2}
                      dir="auto"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={
                        language === "english"
                          ? "پیام خود را به انگلیسی بنویسید... (Enter برای ارسال)"
                          : "پیام خود را به آلمانی بنویسید... (Enter برای ارسال)"
                      }
                      className="max-h-36 min-h-11 flex-1 resize-none rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
                    />

                    {isBusy ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={stop}
                        aria-label="توقف پاسخ"
                      >
                        <Square className="size-4" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        size="icon"
                        disabled={!input.trim()}
                        aria-label="ارسال پیام"
                      >
                        <Send className="size-4" />
                      </Button>
                    )}
                  </div>
                </form>
              </>
            )}
          </Card>
        </section>
      </div>
    </div>
  );
}
