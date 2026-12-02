import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, FileText, Globe, Headphones } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { CommentsSection } from "@/features/comments";
import { getPodcastBySlug } from "@/features/podcasts";
import { LANGUAGE_LABELS } from "@/types/common";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getPodcastBySlug(slug);
  if (!data) return { title: "پادکست یافت نشد | آکادمی زبان" };

  return {
    title: data.metaTitle ?? `${data.title} | آکادمی زبان`,
    description:
      data.metaDescription ??
      data.description?.slice(0, 160) ??
      data.transcription.slice(0, 160),
  };
}

async function PodcastDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const { data: podcast } = await getPodcastBySlug(slug);

  if (!podcast) notFound();

  return (
    <div className="space-y-8">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/podcasts" />}
        className="gap-1.5 text-muted-foreground"
      >
        <ArrowRight className="size-4" />
        بازگشت به لیست پادکست‌ها
      </Button>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <Globe className="size-3 text-primary" />
              {LANGUAGE_LABELS[podcast.language]}
            </Badge>
            <Badge variant="outline" className="font-mono">
              سطح {podcast.level}
            </Badge>
            {podcast.durationMinutes && (
              <Badge variant="outline" className="gap-1">
                <Clock className="size-3" />
                {podcast.durationMinutes} دقیقه
              </Badge>
            )}
          </div>

          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {podcast.title}
          </h1>
          {podcast.description && (
            <p className="text-sm leading-7 text-muted-foreground">
              {podcast.description}
            </p>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="rounded-2xl border border-primary/25 bg-primary/8 p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-primary">
              <Headphones className="size-4" />
              پخش‌کننده صوتی اپیزود
            </div>
            <audio controls src={podcast.audioUrl} className="w-full" />
          </div>

          <div className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <FileText className="size-4 text-primary" />
              متن کامل اپیزود (Transcription)
            </h2>
            <div
              dir="ltr"
              className="rounded-2xl border border-border bg-muted/40 p-5 text-left text-sm leading-8 text-foreground"
            >
              {podcast.transcription}
            </div>
          </div>
        </CardContent>
      </Card>

      <CommentsSection commentableType="podcast" commentableId={podcast.id} />
    </div>
  );
}

export default function PodcastDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40" />
        }
      >
        <PodcastDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
