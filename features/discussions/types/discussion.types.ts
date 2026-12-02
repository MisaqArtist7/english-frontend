import type { CefrLevel, Language } from "@/types/common";

export interface DiscussionSessionItem {
  id: number;
  topic: string;
  questions: string[];
  startAt: string;
  durationMinutes: number;
  maxCapacity: number;
  bookedCount: number;
  remainingCapacity: number;
  language: Language;
  level: CefrLevel;
  meetingUrl: string | null;
  status: string;
  isBooked: boolean;
  instructor: {
    id: number;
    slug: string;
    user: {
      id: number;
      fullName: string;
      avatarUrl: string | null;
    };
  };
}

export interface DiscussionBookingItem {
  id: number;
  discussionId: number;
  userId: number;
  accessType: string;
  status: string;
  createdAt?: string;
  discussion: DiscussionSessionItem;
}

export interface BookDiscussionResponse {
  booking: {
    id: number;
    discussionId: number;
    userId: number;
    accessType: string;
    status: string;
  };
  meetingUrl: string;
  remainingCredits: number;
}
