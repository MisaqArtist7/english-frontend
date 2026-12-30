import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MusicDetailView } from "@/features/music/components/music-detail-view";
import { getSongBySlug, getSongs } from "@/features/music/services/song.service";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getSongBySlug(slug);
  if (!data) return { title: "آهنگ یافت نشد | وکالین" };

  return {
    title: data.metaTitle ?? `متن و ترجمه آهنگ ${data.title} - ${data.artist} | وکالین`,
    description:
      data.metaDescription ??
      data.description?.slice(0, 160) ??
      `یادگیری زبان با آهنگ ${data.title} از ${data.artist} همراه با متن و ترجمه فارسی.`,
  };
}

async function MusicDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const [{ data: song }, { data: allSongs }] = await Promise.all([
    getSongBySlug(slug),
    getSongs(),
  ]);

  if (!song) notFound();

  const relatedSongs = allSongs
    .filter((s) => s.id !== song.id)
    .sort((a, b) => {
      const aScore =
        (a.language === song.language ? 2 : 0) +
        (a.level === song.level ? 1 : 0);
      const bScore =
        (b.language === song.language ? 2 : 0) +
        (b.level === song.level ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  return <MusicDetailView song={song} relatedSongs={relatedSongs} />;
}

export default function MusicDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-[90%] py-8">
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-3xl border border-border bg-muted/40" />
        }
      >
        <MusicDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
