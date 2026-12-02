import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseDetail, getCourseBySlug } from "@/features/courses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getCourseBySlug(slug);

  if (!data) {
    return { title: "دوره یافت نشد | آکادمی زبان" };
  }

  return {
    title: data.metaTitle ?? `${data.title} | آکادمی زبان`,
    description: data.metaDescription ?? data.description.slice(0, 160),
  };
}

async function CourseDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const { data } = await getCourseBySlug(slug);

  if (!data) {
    notFound();
  }

  return <CourseDetail course={data} />;
}

export default function CourseDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-border bg-muted/40" />
        }
      >
        <CourseDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
