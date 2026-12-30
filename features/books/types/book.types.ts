import type { CefrLevel, Language } from "@/types/common";

export type BookStatus = "draft" | "published";
export type BookCategory =
  | "story"
  | "grammar"
  | "vocabulary"
  | "ielts"
  | "business"
  | "general";

export const BOOK_CATEGORY_LABELS: Record<BookCategory, string> = {
  story: "داستان و رمان",
  grammar: "گرامر",
  vocabulary: "واژگان",
  ielts: "آیلتس و آزمون",
  business: "کسب‌وکار",
  general: "عمومی",
};

export interface BookItem {
  id: number;
  title: string;
  slug: string;
  author: string | null;
  description: string | null;
  coverImageUrl: string | null;
  fileUrl: string;
  audioUrl: string | null;
  language: Language;
  level: CefrLevel;
  category: BookCategory | string;
  pagesCount: number | null;
  downloadsCount: number;
  status: BookStatus | string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAt?: string;
}

export interface CreateBookPayload {
  title: string;
  slug: string;
  author?: string;
  description?: string;
  coverImageUrl?: string;
  fileUrl: string;
  audioUrl?: string;
  language: Language;
  level: CefrLevel;
  category?: BookCategory;
  pagesCount?: number;
  metaTitle?: string;
  metaDescription?: string;
  status?: BookStatus;
}

export type UpdateBookPayload = Partial<CreateBookPayload>;
