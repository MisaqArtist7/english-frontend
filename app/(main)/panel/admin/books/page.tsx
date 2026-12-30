import type { Metadata } from "next";
import { BookManager } from "@/features/books/components/book-manager";

export const metadata: Metadata = {
  title: "مدیریت کتابخانه (ادمین) | وکالین",
};

export default function AdminBooksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت کتاب‌های آموزشی</h1>
        <p className="text-sm text-muted-foreground">
          آپلود کتاب‌های PDF/EPUB، تصویر جلد، نسخه صوتی، ویرایش و انتشار در
          کتابخانه
        </p>
      </div>
      <BookManager canDelete />
    </div>
  );
}
