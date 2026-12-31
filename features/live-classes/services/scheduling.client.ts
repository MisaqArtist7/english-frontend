import { apiRequest } from "@/lib/api-client";

export interface CalendarSessionItem {
  type: "live_class_session" | "free_discussion";
  id: number;
  title: string;
  parentTitle?: string;
  startsAt: string;
  endsAt: string;
  status: string;
  meetingUrl: string | null;
}

export interface LiveClassSessionItem {
  id: number;
  liveClassId: number;
  sessionNumber: number;
  title: string;
  startsAt: string;
  endsAt: string;
  meetingUrl: string | null;
  status: "scheduled" | "rescheduled" | "completed" | "cancelled";
  cancelReason: string | null;
  rescheduledFrom: string | null;
}

export async function getMyCalendar(
  token: string,
): Promise<CalendarSessionItem[]> {
  return apiRequest<CalendarSessionItem[]>("/scheduling/my-calendar", {
    token,
  });
}

export async function getLiveClassSessions(
  liveClassId: number,
  token?: string | null,
): Promise<LiveClassSessionItem[]> {
  return apiRequest<LiveClassSessionItem[]>(
    `/scheduling/live-classes/${liveClassId}/sessions`,
    { token: token ?? undefined },
  );
}
