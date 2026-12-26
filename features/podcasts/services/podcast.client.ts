import { apiRequest } from "@/lib/api-client";
import type {
  CreatePodcastPayload,
  PodcastItem,
  UpdatePodcastPayload,
} from "../types/podcast.types";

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
