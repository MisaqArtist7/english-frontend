import type { CefrLevel, Language } from "@/types/common";

export interface CourseInstructorSummary {
  id: number;
  slug: string;
  headline: string;
  user: {
    id: number;
    fullName: string;
    avatarUrl: string | null;
  };
}

export interface CourseLesson {
  id: number;
  title: string;
  slug: string;
  description?: string | null;
  isFreePreview: boolean;
  videoUrl: string | null;
  attachmentUrl?: string | null;
  durationMinutes: number;
  sortOrder: number;
  isLocked: boolean;
}

export interface CourseSummary {
  id: number;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string | null;
  language: Language;
  level: CefrLevel;
  price: number;
  discountPrice: number | null;
  finalPrice: number;
  savingsAmount: number;
  discountPercent: number;
  lessonsCount: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  instructor: CourseInstructorSummary;
}

export interface CourseDetail extends CourseSummary {
  isEnrolled: boolean;
  lessons: CourseLesson[];
}
