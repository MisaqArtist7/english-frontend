import type { Metadata } from "next";
import { FlashcardManager } from "@/features/flashcards/components/flashcard-manager";

export const metadata: Metadata = {
  title: "مدیریت فلش‌کارت‌ها (ادمین) | وکالین",
};

export default function AdminFlashcardsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت فلش‌کارت‌های واژگان</h1>
        <p className="text-sm text-muted-foreground">
          افزودن کلمات همراه با معنی فارسی و چند جمله مثال برای پشت کارت
        </p>
      </div>
      <FlashcardManager canDelete />
    </div>
  );
}
