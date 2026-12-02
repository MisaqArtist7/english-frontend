import { apiRequest } from "@/lib/api-client";
import type { LiveClassItem } from "../types/live-class.types";

export async function getMyLiveClassEnrollments(
  token: string,
): Promise<LiveClassItem[]> {
  return apiRequest<LiveClassItem[]>("/live-classes/my-enrollments", { token });
}

export async function createLiveClass(
  token: string,
  payload: Record<string, unknown>,
) {
  return apiRequest<LiveClassItem>("/live-classes", {
    method: "POST",
    token,
    body: payload,
  });
}
