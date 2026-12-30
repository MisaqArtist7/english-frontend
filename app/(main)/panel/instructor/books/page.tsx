import type { Metadata } from "next";
import { BookManager } from "@/features/books/components/book-manager";

export const metadata: Metadata = {
  title: "مدیریت کتابخانه (استاد) | وکالین",
};

export default function InstructorBooksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت کتاب‌های آموزشی</h1>
        <p className="text-sm text-muted-foreground">
          افزودن و انتشار کتاب‌های آموزشی انگلیسی و آلمانی در کتابخانه
        </p>
      </div>
      <BookManager canDelete={false} />
    </div>
  );
}
