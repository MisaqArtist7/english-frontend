import { apiRequest } from "@/lib/api-client";
import type { ChatMessageItem, ChatRoomItem } from "../types/chat.types";

export async function getChatRooms() {
  return apiRequest<ChatRoomItem[]>("/chat/rooms");
}

export async function getRoomMessages(
  slug: string,
  options?: { afterId?: number; limit?: number },
) {
  const qs = new URLSearchParams();
  if (options?.afterId !== undefined) qs.set("afterId", String(options.afterId));
  if (options?.limit !== undefined) qs.set("limit", String(options.limit));
  const query = qs.toString() ? `?${qs.toString()}` : "";

  return apiRequest<ChatMessageItem[]>(`/chat/rooms/${slug}/messages${query}`);
}

export async function sendRoomMessage(
  slug: string,
  token: string,
  payload: { body: string; replyToId?: number },
) {
  return apiRequest<ChatMessageItem>(`/chat/rooms/${slug}/messages`, {
    method: "POST",
    token,
    body: payload,
  });
}

export async function deleteChatMessage(messageId: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(
    `/chat/messages/${messageId}`,
    {
      method: "DELETE",
      token,
    },
  );
}

export async function updateChatRoomTopic(
  roomId: number,
  token: string,
  dailyTopic: string,
) {
  return apiRequest<ChatRoomItem>(`/chat/rooms/${roomId}`, {
    method: "PATCH",
    token,
    body: { dailyTopic },
  });
}
