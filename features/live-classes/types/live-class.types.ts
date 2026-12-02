import type { CefrLevel, Language } from "@/types/common";

export type LiveClassType = "group" | "private";

export interface LiveClassItem {
  id: number;
  title: string;
  slug: string;
  classType: LiveClassType;
  language: Language;
  level: CefrLevel;
  maxCapacity: number;
  enrolledCount: number;
  remainingCapacity: number;
  totalSessions: number;
  scheduleDescription: string;
  startsAt: string;
  endsAt: string;
  meetingUrl: string | null;
  price: number;
  discountPrice?: number | null;
  finalPrice: number;
  savingsAmount: number;
  discountPercent: number;
  status: string;
  isEnrolled: boolean;
  metaTitle?: string | null;
  metaDescription?: string | null;
  instructor: {
    id: number;
    slug: string;
    headline: string;
    user: {
      id: number;
      fullName: string;
      avatarUrl: string | null;
    };
  };
}
