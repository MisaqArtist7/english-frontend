import { siteConfig } from "@/config/site";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { ApiErrorResponse, ApiResponse } from "@/types/common";
import type {
  BookItem,
  CreateBookPayload,
  UpdateBookPayload,
} from "../types/book.types";

export interface UploadedBookMediaResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export async function uploadBookMedia(
  token: string,
  file: File,
  kind: "cover" | "file" | "audio",
): Promise<UploadedBookMediaResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${siteConfig.apiBaseUrl}/books/upload?type=${kind}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    },
  );

  const payload = (await response.json()) as ApiResponse<UploadedBookMediaResult>;

  if (!response.ok || !payload.success) {
    const err = payload as ApiErrorResponse;
    throw new ApiError(
      err.message || "خطا در آپلود فایل کتاب.",
      response.status,
      err.errors,
    );
  }

  return payload.data;
}

export async function getManageBooks(token: string) {
  return apiRequest<BookItem[]>("/books/manage", { token });
}

export async function createBook(token: string, payload: CreateBookPayload) {
  return apiRequest<BookItem>("/books", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateBook(
  id: number,
  token: string,
  payload: UpdateBookPayload,
) {
  return apiRequest<BookItem>(`/books/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export async function deleteBook(id: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(`/books/${id}`, {
    method: "DELETE",
    token,
  });
}

export async function trackBookDownload(id: number) {
  return apiRequest<{ id: number; downloadsCount: number; fileUrl: string }>(
    `/books/${id}/download`,
    { method: "POST" },
  );
}
