import { siteConfig } from "@/config/site";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { ApiErrorResponse, ApiResponse } from "@/types/common";
import type {
  CreatePodcastPayload,
  PodcastItem,
  UpdatePodcastPayload,
} from "../types/podcast.types";

export interface UploadedMediaResult {
  url: string;
  filename: string;
  size: number;
  mimeType: string;
}

export async function uploadPodcastMedia(
  token: string,
  file: File,
  kind: "audio" | "cover",
): Promise<UploadedMediaResult> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${siteConfig.apiBaseUrl}/podcasts/upload?type=${kind}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    },
  );

  const payload = (await response.json()) as ApiResponse<UploadedMediaResult>;

  if (!response.ok || !payload.success) {
    const err = payload as ApiErrorResponse;
    throw new ApiError(
      err.message || "خطا در آپلود فایل.",
      response.status,
      err.errors,
    );
  }

  return payload.data;
}

export async function getManagePodcasts(
  token: string,
  params?: { language?: string; level?: string; status?: string },
) {
  const qs = new URLSearchParams();
  if (params?.language) qs.set("language", params.language);
  if (params?.level) qs.set("level", params.level);
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString() ? `?${qs.toString()}` : "";

  return apiRequest<PodcastItem[]>(`/podcasts/manage${query}`, {
    token,
  });
}

export async function createPodcast(
  token: string,
  payload: CreatePodcastPayload,
) {
  return apiRequest<PodcastItem>("/podcasts", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updatePodcast(
  id: number,
  token: string,
  payload: UpdatePodcastPayload,
) {
  return apiRequest<PodcastItem>(`/podcasts/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export async function deletePodcast(id: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(`/podcasts/${id}`, {
    method: "DELETE",
    token,
  });
}
