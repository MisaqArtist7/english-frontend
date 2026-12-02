import { apiRequest } from "@/lib/api-client";
import type {
  BookDiscussionResponse,
  DiscussionBookingItem,
  DiscussionSessionItem,
} from "../types/discussion.types";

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
