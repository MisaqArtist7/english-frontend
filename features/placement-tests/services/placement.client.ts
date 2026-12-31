import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type {
  PlacementAttempt,
  PlacementLevelHistoryItem,
  PlacementPlatform,
  PlacementRequestItem,
  PlacementRequestStatus,
  SubmitPlacementResponse,
} from "../types/placement.types";

export async function submitPlacementTest(
  testId: number,
  answers: { questionId: number; selectedOptionIndex: number }[],
  token: string,
  submissionKey?: string,
): Promise<SubmitPlacementResponse> {
  return apiRequest<SubmitPlacementResponse>(
    `/placement-tests/${testId}/submit`,
    {
      method: "POST",
      token,
      body: {
        answers,
        ...(submissionKey ? { submissionKey } : {}),
      },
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

export async function getMyLevelHistory(
  token: string,
): Promise<PlacementLevelHistoryItem[]> {
  return apiRequest<PlacementLevelHistoryItem[]>(
    "/placement-tests/my-level-history",
    { token },
  );
}

export async function createPlacementRequest(
  token: string,
  payload: {
    language?: Language;
    preferredPlatform: PlacementPlatform;
    studentContactHandle?: string;
    studentNote?: string;
  },
): Promise<PlacementRequestItem> {
  return apiRequest<PlacementRequestItem>("/placement-requests", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function getMyPlacementRequests(
  token: string,
): Promise<PlacementRequestItem[]> {
  return apiRequest<PlacementRequestItem[]>("/placement-requests/my", {
    token,
  });
}

export async function cancelPlacementRequest(
  requestId: number,
  token: string,
): Promise<PlacementRequestItem> {
  return apiRequest<PlacementRequestItem>(
    `/placement-requests/${requestId}/cancel`,
    {
      method: "PATCH",
      token,
    },
  );
}

export async function getAssignedPlacementRequests(
  token: string,
): Promise<PlacementRequestItem[]> {
  return apiRequest<PlacementRequestItem[]>("/placement-requests/assigned", {
    token,
  });
}

export async function getAdminPlacementRequests(
  token: string,
  status?: PlacementRequestStatus,
): Promise<PlacementRequestItem[]> {
  const query = status ? `?status=${status}` : "";
  return apiRequest<PlacementRequestItem[]>(`/placement-requests${query}`, {
    token,
  });
}

export async function assignPlacementInstructor(
  requestId: number,
  payload: {
    instructorId: number;
    communicationLink?: string;
    communicationInstructions?: string;
  },
  token: string,
): Promise<PlacementRequestItem> {
  return apiRequest<PlacementRequestItem>(
    `/placement-requests/${requestId}/assign`,
    {
      method: "PATCH",
      token,
      body: payload,
    },
  );
}

export async function updatePlacementRequestStatus(
  requestId: number,
  payload: {
    status: PlacementRequestStatus;
    instructorNotes?: string;
    communicationLink?: string;
  },
  token: string,
): Promise<PlacementRequestItem> {
  return apiRequest<PlacementRequestItem>(
    `/placement-requests/${requestId}/status`,
    {
      method: "PATCH",
      token,
      body: payload,
    },
  );
}

export async function submitPlacementReview(
  requestId: number,
  payload: {
    overallCefrLevel: CefrLevel;
    speakingLevel?: CefrLevel;
    listeningLevel?: CefrLevel;
    grammarLevel?: CefrLevel;
    vocabularyLevel?: CefrLevel;
    readingLevel?: CefrLevel;
    pronunciationScore?: number;
    fluencyScore?: number;
    strengths?: string;
    weaknesses?: string;
    recommendations?: string;
    privateNotes?: string;
  },
  token: string,
): Promise<{ request: PlacementRequestItem }> {
  return apiRequest<{ request: PlacementRequestItem }>(
    `/placement-requests/${requestId}/review`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
}
