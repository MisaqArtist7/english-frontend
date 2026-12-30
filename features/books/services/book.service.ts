import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type { BookItem } from "../types/book.types";

export const MOCK_BOOKS: BookItem[] = [
  {
    id: 1,
    title: "Short Stories in English for Beginners",
    slug: "short-stories-english-beginners",
    author: "Olly Richards",
    description:
      "مجموعه داستان‌های کوتاه و جذاب انگلیسی مخصوص زبان‌آموزان سطح A2 و B1 با واژگان کاربردی روزمره و تمرین درک مطلب.",
    coverImageUrl: null,
    fileUrl: "https://example.com/books/short-stories-en.pdf",
    audioUrl: null,
    language: "english",
    level: "A2",
    category: "story",
    pagesCount: 148,
    downloadsCount: 342,
    status: "published",
  },
  {
    id: 2,
    title: "Essential English Idioms & Phrasal Verbs",
    slug: "essential-english-idioms-phrasal-verbs",
    author: "Vocalin Editorial",
    description:
      "راهنمای جامع اصطلاحات و افعال عبارتی ضروری برای مکالمه طبیعی انگلیسی و نمره بالای Speaking آیلتس.",
    coverImageUrl: null,
    fileUrl: "https://example.com/books/essential-idioms.pdf",
    audioUrl: null,
    language: "english",
    level: "B2",
    category: "ielts",
    pagesCount: 96,
    downloadsCount: 218,
    status: "published",
  },
  {
    id: 3,
    title: "Kurzgeschichten auf Deutsch (A1–A2)",
    slug: "kurzgeschichten-auf-deutsch-a1-a2",
    author: "Anna Weber",
    description:
      "داستان‌های کوتاه آلمانی برای تقویت مهارت خواندن (Lesen) و آشنایی با ساختار جملات پرکاربرد زندگی در آلمان.",
    coverImageUrl: null,
    fileUrl: "https://example.com/books/kurzgeschichten-de.pdf",
    audioUrl: null,
    language: "german",
    level: "A1",
    category: "story",
    pagesCount: 84,
    downloadsCount: 129,
    status: "published",
  },
];

export async function getBooks(filters?: {
  language?: Language;
  level?: CefrLevel;
  category?: string;
}): Promise<{ data: BookItem[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  if (filters?.category) params.set("category", filters.category);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<BookItem[]>(`/books${query}`);
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_BOOKS];
    if (filters?.language) {
      filtered = filtered.filter((b) => b.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((b) => b.level === filters.level);
    }
    if (filters?.category) {
      filtered = filtered.filter((b) => b.category === filters.category);
    }
    return { data: filtered, isMock: true };
  }
}

export async function getBookBySlug(
  slug: string,
): Promise<{ data: BookItem | null; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await apiRequest<BookItem>(`/books/${slug}`);
    return { data, isMock: false };
  } catch {
    const found = MOCK_BOOKS.find((b) => b.slug === slug) ?? null;
    return { data: found, isMock: true };
  }
}
