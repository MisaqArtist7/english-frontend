"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarClock,
  Globe,
  GraduationCap,
  Users,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatToman } from "@/lib/api-client";
import {
  CEFR_LEVELS,
  LANGUAGE_LABELS,
  type CefrLevel,
  type Language,
} from "@/types/common";
import type { LiveClassItem, LiveClassType } from "../types/live-class.types";

export function LiveClassesCatalog({
  classes,
  isMock,
}: {
  classes: LiveClassItem[];
  isMock: boolean;
}) {
  const [language, setLanguage] = useState<"all" | Language>("all");
  const [level, setLevel] = useState<"all" | CefrLevel>("all");
  const [classType, setClassType] = useState<"all" | LiveClassType>("all");

  const filtered = useMemo(() => {
    return classes.filter((item) => {
      if (language !== "all" && item.language !== language) return false;
      if (level !== "all" && item.level !== level) return false;
      if (classType !== "all" && item.classType !== classType) return false;
      return true;
    });
  }, [classes, language, level, classType]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Video className="size-3.5" />
            کلاس‌های آنلاین تعاملی
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            کلاس‌های زنده گروهی و خصوصی
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            کلاس‌های آنلاین با ظرفیت محدود، برنامه منظم هفتگی و دسترسی مستقیم به
            لینک کلاس پس از ثبت‌نام.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              زبان:
            </span>
            {(["all", "english", "german"] as const).map((lang) => (
              <Button
                key={lang}
                size="xs"
                variant={language === lang ? "default" : "outline"}
                onClick={() => setLanguage(lang)}
              >
                {lang === "all" ? "همه" : LANGUAGE_LABELS[lang]}
              </Button>
            ))}
          </div>

          <div className="h-4 w-px bg-border max-sm:hidden" />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              نوع کلاس:
            </span>
            {(
              [
                { value: "all", label: "همه" },
                { value: "group", label: "گروهی" },
                { value: "private", label: "خصوصی" },
              ] as const
            ).map((opt) => (
              <Button
                key={opt.value}
                size="xs"
                variant={classType === opt.value ? "default" : "outline"}
                onClick={() => setClassType(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>

          <div className="h-4 w-px bg-border max-sm:hidden" />

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 text-xs font-medium text-muted-foreground">
              سطح:
            </span>
            <Button
              size="xs"
              variant={level === "all" ? "default" : "outline"}
              onClick={() => setLevel("all")}
            >
              همه
            </Button>
            {CEFR_LEVELS.map((lvl) => (
              <Button
                key={lvl}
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
      </div>

      {isMock && (
        <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه مطابق با{" "}
          <span className="font-mono">GET /api/v1/live-classes</span> نمایش داده
          می‌شوند.
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          کلاس آنلاینی با این فیلتر پیدا نشد.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className="group flex h-full flex-col justify-between border-border/80 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
            >
              <div>
                <CardHeader className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary" className="gap-1">
                        <Globe className="size-3 text-primary" />
                        {LANGUAGE_LABELS[item.language]}
                      </Badge>
                      <Badge variant="outline" className="font-mono">
                        {item.level}
                      </Badge>
                      <Badge variant="outline">
                        {item.classType === "group" ? "گروهی" : "خصوصی"}
                      </Badge>
                    </div>
                    {item.discountPercent > 0 && (
                      <Badge className="bg-primary text-primary-foreground">
                        {item.discountPercent}٪ تخفیف
                      </Badge>
                    )}
                  </div>

                  <CardTitle className="text-base font-bold leading-snug group-hover:text-primary">
                    <Link href={`/live-classes/${item.slug}`}>{item.title}</Link>
                  </CardTitle>

                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <GraduationCap className="size-3.5 text-primary" />
                    {item.instructor.user.fullName}
                  </p>
                </CardHeader>

                <CardContent className="space-y-2.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <CalendarClock className="size-4 shrink-0 text-primary" />
                    <span>{item.scheduleDescription}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">
                    <span className="flex items-center gap-1.5">
                      <Users className="size-3.5 text-primary" />
                      ظرفیت باقی‌مانده
                    </span>
                    <span className="font-bold text-foreground">
                      {item.remainingCapacity} از {item.maxCapacity} نفر
                    </span>
                  </div>
                </CardContent>
              </div>

              <CardFooter className="items-center justify-between gap-2 bg-muted/30">
                <div className="flex flex-col">
                  {item.discountPercent > 0 && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatToman(item.price)}
                    </span>
                  )}
                  <span className="text-sm font-extrabold text-primary">
                    {formatToman(item.finalPrice)}
                  </span>
                </div>
                <Button
                  size="sm"
                  render={<Link href={`/live-classes/${item.slug}`} />}
                >
                  جزئیات و ثبت‌نام
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
