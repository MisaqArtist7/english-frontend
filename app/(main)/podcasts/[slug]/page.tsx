import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CommentsSection } from "@/features/comments";
import { getPodcastBySlug, getPodcasts } from "@/features/podcasts";
import { PodcastEpisodeView } from "@/features/podcasts/components/podcast-episode-view";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getPodcastBySlug(slug);
  if (!data) return { title: "پادکست یافت نشد | وکالین" };

  return {
    title: data.metaTitle ?? `${data.title} | وکالین`,
    description:
      data.metaDescription ??
      data.description?.slice(0, 160) ??
      data.transcription.slice(0, 160),
  };
}

async function PodcastDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const [{ data: podcast }, { data: allPodcasts }] = await Promise.all([
    getPodcastBySlug(slug),
    getPodcasts(),
  ]);

  if (!podcast) notFound();

  const relatedPodcasts = allPodcasts
    .filter((item) => item.id !== podcast.id)
    .sort((a, b) => {
      const aScore =
        (a.language === podcast.language ? 2 : 0) +
        (a.level === podcast.level ? 1 : 0);
      const bScore =
        (b.language === podcast.language ? 2 : 0) +
        (b.level === podcast.level ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <PodcastEpisodeView
        podcast={podcast}
        relatedPodcasts={relatedPodcasts}
      />

      <CommentsSection commentableType="podcast" commentableId={podcast.id} />
    </div>
  );
}

export default function PodcastDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-[90%] py-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-64 animate-pulse rounded-3xl border border-border bg-muted/40" />
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="h-96 animate-pulse rounded-3xl border border-border bg-muted/40 lg:col-span-8" />
              <div className="h-96 animate-pulse rounded-3xl border border-border bg-muted/40 lg:col-span-4" />
            </div>
          </div>
        }
      >
        <PodcastDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
