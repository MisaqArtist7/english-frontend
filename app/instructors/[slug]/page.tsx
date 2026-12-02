import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getInstructorBySlug, InstructorDetail } from "@/features/instructors";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getInstructorBySlug(slug);

  if (!data) {
    return { title: "استاد یافت نشد | آکادمی زبان" };
  }

  return {
    title: data.metaTitle ?? `${data.user.fullName} | ${data.headline}`,
    description: data.metaDescription ?? data.bio.slice(0, 160),
  };
}

async function InstructorDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const { data } = await getInstructorBySlug(slug);

  if (!data) {
    notFound();
  }

  return <InstructorDetail instructor={data} />;
}

export default function InstructorDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-border bg-muted/40" />
        }
      >
        <InstructorDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
