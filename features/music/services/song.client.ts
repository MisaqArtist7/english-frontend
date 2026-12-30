import { siteConfig } from "@/config/site";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { ApiErrorResponse, ApiResponse } from "@/types/common";
import type {
  CreateSongPayload,
  SongItem,
  UpdateSongPayload,
} from "../types/song.types";

export interface UploadedSongMediaResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export async function uploadSongMedia(
  token: string,
  file: File,
  kind: "audio" | "cover",
): Promise<UploadedSongMediaResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${siteConfig.apiBaseUrl}/songs/upload?type=${kind}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    },
  );

  const payload = (await response.json()) as ApiResponse<UploadedSongMediaResult>;

  if (!response.ok || !payload.success) {
    const err = payload as ApiErrorResponse;
    throw new ApiError(
      err.message || "خطا در آپلود فایل موسیقی.",
      response.status,
      err.errors,
    );
  }

  return payload.data;
}

export async function getManageSongs(token: string) {
  return apiRequest<SongItem[]>("/songs/manage", { token });
}

export async function createSong(token: string, payload: CreateSongPayload) {
  return apiRequest<SongItem>("/songs", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateSong(
  id: number,
  token: string,
  payload: UpdateSongPayload,
) {
  return apiRequest<SongItem>(`/songs/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export async function deleteSong(id: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(`/songs/${id}`, {
    method: "DELETE",
    token,
  });
}
