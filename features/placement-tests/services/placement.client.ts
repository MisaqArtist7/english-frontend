import { apiRequest } from "@/lib/api-client";
import type {
  PlacementAttempt,
  SubmitPlacementResponse,
} from "../types/placement.types";

export async function submitPlacementTest(
  testId: number,
  answers: { questionId: number; selectedOptionIndex: number }[],
  token: string,
): Promise<SubmitPlacementResponse> {
  return apiRequest<SubmitPlacementResponse>(
    `/placement-tests/${testId}/submit`,
    {
      method: "POST",
      token,
      body: { answers },
    },
  );
}

export async function getMyPlacementAttempts(
  token: string,
): Promise<PlacementAttempt[]> {
  return apiRequest<PlacementAttempt[]>("/placement-tests/my-attempts", {
    token,
  });
}
