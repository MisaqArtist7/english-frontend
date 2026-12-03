import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getPlacementTestBySlug,
  PlacementTestRunner,
} from "@/features/placement-tests";

type PageProps = {
  params: Promise<{ slug: string }>;
};

async function PlacementTestLoader({ params }: PageProps) {
  const { slug } = await params;
  const { data } = await getPlacementTestBySlug(slug);
  if (!data) notFound();

  return <PlacementTestRunner test={data} />;
}

export default function PlacementTestDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40" />
        }
      >
        <PlacementTestLoader params={params} />
      </Suspense>
    </div>
  );
}
