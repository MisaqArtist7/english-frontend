import type { Metadata } from "next";
import { CourseManager } from "@/features/courses/components/course-manager";

export const metadata: Metadata = {
  title: "مدیریت دوره‌ها (استاد) | وکالین",
};

export default function InstructorCoursesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت دوره‌های آموزشی</h1>
        <p className="text-sm text-muted-foreground">
          افزودن دوره جدید، آپلود کاور و ویدیوی جلسات و مدیریت سرفصل‌ها
        </p>
      </div>
      <CourseManager canDelete={false} />
    </div>
  );
}
