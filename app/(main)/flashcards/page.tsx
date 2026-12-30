import type { Metadata } from "next";
import { FlashcardsCatalog } from "@/features/flashcards/components/flashcards-catalog";
import { getFlashcards } from "@/features/flashcards/services/flashcard.service";

export const metadata: Metadata = {
  title: "فلش‌کارت واژگان انگلیسی و آلمانی | وکالین",
  description:
    "یادگیری سریع واژگان انگلیسی و آلمانی با فلش‌کارت‌های سه‌بعدی، تلفظ صوتی، معنی فارسی و جملات مثال.",
};

export default async function FlashcardsPage() {
  const { data, isMock } = await getFlashcards();

  return (
    <div className="mx-auto w-[90%] py-8">
      <FlashcardsCatalog flashcards={data} isMock={isMock} />
    </div>
  );
}
