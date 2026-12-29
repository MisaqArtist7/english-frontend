import type { Metadata } from "next";
import { CourseManager } from "@/features/courses/components/course-manager";

export const metadata: Metadata = {
  title: "مدیریت دوره‌ها (ادمین) | وکالین",
};

export default function AdminCoursesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت دوره‌های آموزشی</h1>
        <p className="text-sm text-muted-foreground">
          افزودن دوره جدید، آپلود کاور، مدیریت جلسات و ویدیوها، انتشار یا حذف
          دوره‌ها
        </p>
      </div>
      <CourseManager canDelete />
    </div>
  );
}
