import type { CefrLevel, Language } from "@/types/common";

export interface PlacementQuestion {
  id: number;
  questionText: string;
  options: string[];
  points: number;
  sortOrder: number;
}

export interface PlacementTestSummary {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  language: Language;
  durationMinutes: number | null;
  isActive: boolean;
  questionsCount?: number;
}

export interface PlacementTestDetail extends PlacementTestSummary {
  questions: PlacementQuestion[];
}

export interface PlacementAttempt {
  id: number;
  testId: number;
  score: number;
  maxScore: number;
  determinedLevel: CefrLevel;
  completedAt: string;
  test?: {
    id: number;
    title: string;
    slug: string;
    language: Language;
  };
}

export interface SubmitPlacementResponse {
  attempt: PlacementAttempt;
  percentage: number;
}
