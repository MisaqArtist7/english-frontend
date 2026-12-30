import type { Metadata } from "next";
import { FlashcardManager } from "@/features/flashcards/components/flashcard-manager";

export const metadata: Metadata = {
  title: "مدیریت فلش‌کارت‌ها (استاد) | وکالین",
};

export default function InstructorFlashcardsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">مدیریت فلش‌کارت‌های واژگان</h1>
        <p className="text-sm text-muted-foreground">
          افزودن و ویرایش فلش‌کارت‌های واژگان همراه با جملات مثال
        </p>
      </div>
      <FlashcardManager canDelete={false} />
    </div>
  );
}
