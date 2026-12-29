import { Suspense } from "react";
import type { Metadata } from "next";
import { CoursesCatalog, getCourses } from "@/features/courses";

export const metadata: Metadata = {
  title: "دوره‌های ضبط‌شده انگلیسی و آلمانی | وکالین",
  description:
    "مشاهده و فیلتر دوره‌های ویدیویی زبان انگلیسی و آلمانی بر اساس سطح CEFR از A1 تا C2.",
};

export default async function CoursesPage() {
  const { data, isMock } = await getCourses();

  return (
    <div className="mx-auto w-[90%] py-8">
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-3xl border border-border bg-muted/40" />
        }
      >
        <CoursesCatalog courses={data} isMock={isMock} />
      </Suspense>
    </div>
  );
}
