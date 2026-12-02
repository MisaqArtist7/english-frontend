import { apiRequest } from "@/lib/api-client";
import type { PodcastItem } from "../types/podcast.types";

export async function createPodcast(
  token: string,
  payload: Record<string, unknown>,
) {
  return apiRequest<PodcastItem>("/podcasts", {
    method: "POST",
    token,
    body: payload,
  });
}
