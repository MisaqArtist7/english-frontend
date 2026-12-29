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

export type CourseStatus = "draft" | "published" | "archived";

export interface CourseDetail extends CourseSummary {
  isEnrolled: boolean;
  lessons: CourseLesson[];
}

export interface ManageCourseItem extends CourseSummary {
  status: CourseStatus | string;
  freeDiscussionBonus?: number;
  lessons: CourseLesson[];
  createdAt?: string;
}

export interface CreateCoursePayload {
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  language: Language;
  level: CefrLevel;
  price: number;
  discountPrice?: number | null;
  freeDiscussionBonus?: number;
  metaTitle?: string;
  metaDescription?: string;
  status?: CourseStatus;
}

export type UpdateCoursePayload = Partial<CreateCoursePayload>;

export interface CreateLessonPayload {
  title: string;
  slug: string;
  description?: string;
  videoUrl: string;
  isFreePreview?: boolean;
  attachmentUrl?: string;
  sortOrder: number;
  durationMinutes: number;
}
