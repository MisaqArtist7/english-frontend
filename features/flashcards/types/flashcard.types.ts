import type { CefrLevel, Language } from "@/types/common";

export type FlashcardStatus = "draft" | "published";
export type FlashcardCategory =
  | "daily"
  | "ielts"
  | "work"
  | "travel"
  | "academic"
  | "grammar";

export type PartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "phrase";

export const FLASHCARD_CATEGORY_LABELS: Record<FlashcardCategory, string> = {
  daily: "روزمره",
  ielts: "آیلتس",
  work: "محیط کار",
  travel: "سفر",
  academic: "آکادمیک",
  grammar: "گرامر و ساختار",
};

export const PART_OF_SPEECH_LABELS: Record<PartOfSpeech, string> = {
  noun: "اسم (Noun)",
  verb: "فعل (Verb)",
  adjective: "صفت (Adj)",
  adverb: "قید (Adv)",
  phrase: "عبارت (Phrase)",
};

export interface FlashcardExample {
  sentence: string;
  translationFa: string;
}

export interface FlashcardItem {
  id: number;
  word: string;
  phonetic: string | null;
  partOfSpeech: PartOfSpeech | string | null;
  meaningFa: string;
  examples: FlashcardExample[];
  language: Language;
  level: CefrLevel;
  category: FlashcardCategory | string;
  status: FlashcardStatus | string;
  createdAt?: string;
}

export interface CreateFlashcardPayload {
  word: string;
  phonetic?: string;
  partOfSpeech?: PartOfSpeech;
  meaningFa: string;
  examples: FlashcardExample[];
  language?: Language;
  level?: CefrLevel;
  category?: FlashcardCategory;
  status?: FlashcardStatus;
}

export type UpdateFlashcardPayload = Partial<CreateFlashcardPayload>;
