import type { CefrLevel, Language } from "@/types/common";

export type PlacementSkill = "grammar" | "vocabulary" | "reading" | "listening";
export type PlacementPlatform = "bale" | "eitaa";
export type PlacementRequestStatus =
  | "pending"
  | "assigned"
  | "waiting_for_student"
  | "in_progress"
  | "waiting_for_instructor"
  | "completed"
  | "rejected"
  | "cancelled";

export const PLACEMENT_SKILL_LABELS: Record<PlacementSkill, string> = {
  grammar: "گرامر (Grammar)",
  vocabulary: "واژگان (Vocabulary)",
  reading: "درک مطلب (Reading)",
  listening: "شنیداری (Listening)",
};

export const PLACEMENT_PLATFORM_LABELS: Record<PlacementPlatform, string> = {
  bale: "پیام‌رسان بله (Bale)",
  eitaa: "پیام‌رسان ایتا (Eitaa)",
};

export const PLACEMENT_STATUS_LABELS: Record<PlacementRequestStatus, string> = {
  pending: "در انتظار بررسی و تخصیص استاد",
  assigned: "استاد ارزیاب تخصیص یافت",
  waiting_for_student: "در انتظار پیام زبان‌آموز",
  in_progress: "در حال ارزیابی",
  waiting_for_instructor: "در انتظار ثبت نتیجه توسط استاد",
  completed: "تکمیل‌شده (نتیجه تاییدشده)",
  rejected: "رد شده",
  cancelled: "لغو شده",
};

export interface PlacementSection {
  id: number;
  testId: number;
  skill: PlacementSkill;
  title: string;
  description: string | null;
  sortOrder: number;
}

export interface PlacementQuestion {
  id: number;
  sectionId?: number | null;
  skill?: PlacementSkill;
  questionType?: string;
  passage?: string | null;
  audioUrl?: string | null;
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
  version?: number;
  durationMinutes: number | null;
  isActive: boolean;
  questionsCount?: number;
  sections?: PlacementSection[];
}

export interface PlacementTestDetail extends PlacementTestSummary {
  questions: PlacementQuestion[];
}

export interface PlacementSkillResult {
  id?: number;
  skill: PlacementSkill | string;
  score: number;
  maxScore: number;
  percentage: number;
  estimatedLevel: CefrLevel;
}

export interface PlacementAttempt {
  id: number;
  testId: number;
  testVersion?: number;
  score: number;
  maxScore: number;
  determinedLevel: CefrLevel;
  isEstimated?: boolean;
  completedAt: string;
  skillResults?: PlacementSkillResult[];
  test?: {
    id: number;
    title: string;
    slug: string;
    language: Language;
    version?: number;
  };
}

export interface SubmitPlacementResponse {
  attempt: PlacementAttempt;
  percentage: number;
  resultType?: "estimated";
  resultLabel?: string;
  disclaimer?: string;
  assessedSkills?: string[];
  skillResults?: PlacementSkillResult[];
  deduplicated?: boolean;
}

export interface PlacementLevelHistoryItem {
  id: number;
  language: Language;
  previousLevel: CefrLevel | null;
  newLevel: CefrLevel;
  source: "quick_online" | "instructor_assessment" | "admin_override";
  attemptId: number | null;
  requestId: number | null;
  note: string | null;
  createdAt: string;
}

export interface PlacementReviewItem {
  id: number;
  requestId?: number;
  speakingLevel: CefrLevel | null;
  listeningLevel: CefrLevel | null;
  grammarLevel: CefrLevel | null;
  vocabularyLevel: CefrLevel | null;
  readingLevel: CefrLevel | null;
  pronunciationScore: number | null;
  fluencyScore: number | null;
  overallCefrLevel: CefrLevel;
  strengths: string | null;
  weaknesses: string | null;
  recommendations: string | null;
  privateNotes?: string | null;
  createdAt: string;
}

export interface PlacementRequestItem {
  id: number;
  studentId: number;
  language: Language;
  assessmentType: string;
  preferredPlatform: PlacementPlatform;
  studentContactHandle: string | null;
  studentNote: string | null;
  communicationLink: string | null;
  communicationInstructions: string | null;
  assignedInstructorId: number | null;
  status: PlacementRequestStatus;
  instructorNotes: string | null;
  finalCefrLevel: CefrLevel | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  student?: {
    id: number;
    fullName: string;
    phone: string;
    avatarUrl?: string | null;
    placementAttempts?: PlacementAttempt[];
  };
  assignedInstructor?: {
    id: number;
    slug: string;
    headline: string;
    user?: {
      id: number;
      fullName: string;
      avatarUrl?: string | null;
    };
  } | null;
  reviews?: PlacementReviewItem[];
}
