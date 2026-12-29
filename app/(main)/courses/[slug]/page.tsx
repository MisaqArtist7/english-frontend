import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CourseDetail, getCourseBySlug, getCourses } from "@/features/courses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getCourseBySlug(slug);

  if (!data) {
    return { title: "دوره یافت نشد | وکالین" };
  }

  return {
    title: data.metaTitle ?? `${data.title} | وکالین`,
    description: data.metaDescription ?? data.description.slice(0, 160),
  };
}

async function CourseDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const [{ data: course }, { data: allCourses }] = await Promise.all([
    getCourseBySlug(slug),
    getCourses(),
  ]);

  if (!course) {
    notFound();
  }

  const relatedCourses = allCourses
    .filter((item) => item.id !== course.id)
    .sort((a, b) => {
      const aScore =
        (a.language === course.language ? 2 : 0) +
        (a.level === course.level ? 1 : 0);
      const bScore =
        (b.language === course.language ? 2 : 0) +
        (b.level === course.level ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 3);

  return <CourseDetail course={course} relatedCourses={relatedCourses} />;
}

export default function CourseDetailPage({ params }: PageProps) {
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
        <CourseDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
