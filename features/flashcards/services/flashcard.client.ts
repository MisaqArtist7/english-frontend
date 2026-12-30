import { apiRequest } from "@/lib/api-client";
import type {
  CreateFlashcardPayload,
  FlashcardItem,
  UpdateFlashcardPayload,
} from "../types/flashcard.types";

export async function getManageFlashcards(token: string) {
  return apiRequest<FlashcardItem[]>("/flashcards/manage", { token });
}

export async function createFlashcard(
  token: string,
  payload: CreateFlashcardPayload,
) {
  return apiRequest<FlashcardItem>("/flashcards", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function updateFlashcard(
  id: number,
  token: string,
  payload: UpdateFlashcardPayload,
) {
  return apiRequest<FlashcardItem>(`/flashcards/${id}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export async function deleteFlashcard(id: number, token: string) {
  return apiRequest<{ deleted: boolean; id: number }>(`/flashcards/${id}`, {
    method: "DELETE",
    token,
  });
}
