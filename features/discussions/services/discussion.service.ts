import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type {
  BookDiscussionResponse,
  DiscussionBookingItem,
  DiscussionSessionItem,
} from "../types/discussion.types";

export const MOCK_DISCUSSIONS: DiscussionSessionItem[] = [
  {
    id: 1,
    topic: "Travel Stories & Cultural Differences",
    questions: [
      "What is the most memorable trip you have ever taken?",
      "How do cultural habits differ when meeting new people?",
      "Do you prefer solo travel or group adventures?",
    ],
    startAt: "2026-12-10T18:00:00.000Z",
    durationMinutes: 60,
    maxCapacity: 8,
    bookedCount: 5,
    remainingCapacity: 3,
    language: "english",
    level: "B1",
    meetingUrl: null,
    status: "scheduled",
    isBooked: false,
    instructor: {
      id: 1,
      slug: "sara-mohammadi",
      user: {
        id: 3,
        fullName: "سارا محمدی",
        avatarUrl: "/images/instructors/instructor-sara.jpg",
      },
    },
  },
  {
    id: 2,
    topic: "Alltag in Deutschland: Arbeit & Freizeit",
    questions: [
      "Wie sieht ein typischer Arbeitstag für dich aus?",
      "Welche Hobbys helfen dir beim Stressabbau?",
    ],
    startAt: "2026-12-12T17:30:00.000Z",
    durationMinutes: 60,
    maxCapacity: 6,
    bookedCount: 4,
    remainingCapacity: 2,
    language: "german",
    level: "A2",
    meetingUrl: null,
    status: "scheduled",
    isBooked: false,
    instructor: {
      id: 3,
      slug: "niloufar-karimi",
      user: {
        id: 5,
        fullName: "نیلوفر کریمی",
        avatarUrl: "/images/instructors/instructor-niloufar.jpg",
      },
    },
  },
  {
    id: 3,
    topic: "Remote Work, AI & Future Careers",
    questions: [
      "How is AI changing your daily workflow?",
      "What makes a remote team truly effective?",
    ],
    startAt: "2026-12-14T19:00:00.000Z",
    durationMinutes: 75,
    maxCapacity: 8,
    bookedCount: 6,
    remainingCapacity: 2,
    language: "english",
    level: "B2",
    meetingUrl: null,
    status: "scheduled",
    isBooked: false,
    instructor: {
      id: 2,
      slug: "amir-hosseini",
      user: {
        id: 4,
        fullName: "امیر حسینی",
        avatarUrl: "/images/instructors/instructor-amir.jpg",
      },
    },
  },
];

export async function getDiscussions(filters?: {
  language?: Language;
  level?: CefrLevel;
}): Promise<{ data: DiscussionSessionItem[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<DiscussionSessionItem[]>(
      `/discussions${query}`,
    );
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_DISCUSSIONS];
    if (filters?.language) {
      filtered = filtered.filter((d) => d.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((d) => d.level === filters.level);
    }
    return { data: filtered, isMock: true };
  }
}

export async function getMyDiscussionBookings(
  token: string,
): Promise<DiscussionBookingItem[]> {
  return apiRequest<DiscussionBookingItem[]>("/discussions/my-bookings", {
    token,
  });
}

export async function bookDiscussion(
  discussionId: number,
  token: string,
): Promise<BookDiscussionResponse> {
  return apiRequest<BookDiscussionResponse>(
    `/discussions/${discussionId}/book`,
    {
      method: "POST",
      token,
    },
  );
}

export async function cancelDiscussionBooking(
  discussionId: number,
  token: string,
) {
  return apiRequest<{
    cancelled: boolean;
    creditRefunded: boolean;
    remainingCredits: number;
  }>(`/discussions/${discussionId}/book`, {
    method: "DELETE",
    token,
  });
}

export async function createDiscussion(
  token: string,
  payload: Record<string, unknown>,
) {
  return apiRequest<DiscussionSessionItem>("/discussions", {
    method: "POST",
    token,
    body: payload,
  });
}
