import type { CefrLevel, Language } from "@/types/common";

export type ExpressionType = "idiom" | "proverb";
export type ExpressionStatus = "draft" | "published";
export type ExpressionCategory =
  | "daily"
  | "work"
  | "travel"
  | "ielts"
  | "wisdom"
  | "relationships";

export const EXPRESSION_CATEGORY_LABELS: Record<ExpressionCategory, string> = {
  daily: "روزمره",
  work: "محیط کار",
  travel: "سفر",
  ielts: "آیلتس",
  wisdom: "حکمت و تجربه",
  relationships: "روابط",
};

export interface ExpressionItem {
  id: number;
  type: ExpressionType | string;
  phrase: string;
  meaningFa: string;
  literalMeaningFa: string | null;
  exampleSentence: string;
  exampleMeaningFa: string | null;
  language: Language;
  level: CefrLevel;
  category: ExpressionCategory | string;
  status: ExpressionStatus | string;
  createdAt?: string;
}

export interface CreateExpressionPayload {
  type: ExpressionType;
  phrase: string;
  meaningFa: string;
  literalMeaningFa?: string;
  exampleSentence: string;
  exampleMeaningFa?: string;
  language?: Language;
  level?: CefrLevel;
  category?: ExpressionCategory;
  status?: ExpressionStatus;
}

export type UpdateExpressionPayload = Partial<CreateExpressionPayload>;
