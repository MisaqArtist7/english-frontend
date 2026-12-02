"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Clock, Globe, Headphones, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LANGUAGE_LABELS, type Language } from "@/types/common";
import type { PodcastItem } from "../types/podcast.types";

export function PodcastsCatalog({
  podcasts,
  isMock,
}: {
  podcasts: PodcastItem[];
  isMock: boolean;
}) {
  const [language, setLanguage] = useState<"all" | Language>("all");

  const filtered = useMemo(() => {
    if (language === "all") return podcasts;
    return podcasts.filter((p) => p.language === language);
  }, [podcasts, language]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Headphones className="size-3.5" />
            پادکست‌های آموزشی با متن کامل
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            پادکست‌های تقویت شنیداری انگلیسی و آلمانی
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            هر اپیزود همراه با فایل صوتی و متن کامل (Transcription) برای یادگیری
            عمیق‌تر واژگان و تلفظ طبیعی.
          </p>
        </div>

        <div className="flex gap-2">
          {(["all", "english", "german"] as const).map((lang) => (
            <Button
              key={lang}
              size="sm"
              variant={language === lang ? "default" : "outline"}
              onClick={() => setLanguage(lang)}
            >
              {lang === "all" ? "همه زبان‌ها" : LANGUAGE_LABELS[lang]}
            </Button>
          ))}
        </div>
      </div>

      {isMock && (
        <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
          داده‌های نمونه مطابق با{" "}
          <span className="font-mono">GET /api/v1/podcasts</span> نمایش داده
          می‌شوند.
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((podcast) => (
          <Card
            key={podcast.id}
            className="group flex flex-col justify-between border-border/80 transition-all hover:border-primary/40 hover:shadow-md"
          >
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5">
                  <Badge variant="secondary" className="gap-1">
                    <Globe className="size-3 text-primary" />
                    {LANGUAGE_LABELS[podcast.language]}
                  </Badge>
                  <Badge variant="outline" className="font-mono">
                    {podcast.level}
                  </Badge>
                </div>
                {podcast.durationMinutes && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    {podcast.durationMinutes} دقیقه
                  </span>
                )}
              </div>

              <CardTitle className="text-base font-bold group-hover:text-primary">
                <Link href={`/podcasts/${podcast.slug}`}>{podcast.title}</Link>
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
                {podcast.description}
              </p>
            </CardContent>

            <CardFooter className="justify-between bg-muted/30">
              <span className="text-xs text-muted-foreground">
                همراه با متن کامل (SEO Transcription)
              </span>
              <Button
                size="sm"
                render={<Link href={`/podcasts/${podcast.slug}`} />}
                className="gap-1.5"
              >
                <Play className="size-3.5" />
                شنیدن اپیزود
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
