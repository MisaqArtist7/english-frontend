import { apiRequest } from "@/lib/api-client";
import type { CommentableType, CommentItem } from "../types/comment.types";

export async function getApprovedComments(
  commentableType: CommentableType,
  commentableId: number,
): Promise<CommentItem[]> {
  try {
    return await apiRequest<CommentItem[]>(
      `/comments?commentableType=${commentableType}&commentableId=${commentableId}`,
    );
  } catch {
    return [
      {
        id: 101,
        body: "توضیحات بسیار روان و کاربردی بود، مخصوصاً بخش مثال‌های واقعی.",
        commentableType,
        commentableId,
        parentId: null,
        isApproved: true,
        createdAt: "2026-12-01T12:00:00.000Z",
        user: { id: 10, fullName: "مهدی رضایی", avatarUrl: null },
        replies: [
          {
            id: 102,
            body: "خوشحالیم که مفید بود! در قسمت‌های بعدی مثال‌های بیشتری اضافه می‌کنیم.",
            commentableType,
            commentableId,
            parentId: 101,
            isApproved: true,
            createdAt: "2026-12-01T14:30:00.000Z",
            user: { id: 3, fullName: "سارا محمدی", avatarUrl: null },
          },
        ],
      },
    ];
  }
}

export async function createComment(
  token: string,
  payload: {
    commentableType: CommentableType;
    commentableId: number;
    parentId?: number;
    body: string;
  },
) {
  return apiRequest<CommentItem>("/comments", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function getPendingComments(token: string) {
  return apiRequest<CommentItem[]>("/comments/pending", { token });
}

export async function approveComment(id: number, token: string) {
  return apiRequest<CommentItem>(`/comments/${id}/approve`, {
    method: "PATCH",
    token,
  });
}

export async function deleteComment(id: number, token: string) {
  return apiRequest<{ deleted: boolean }>(`/comments/${id}`, {
    method: "DELETE",
    token,
  });
}
