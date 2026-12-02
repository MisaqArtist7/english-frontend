export type Language = "english" | "german";

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

export const LANGUAGE_LABELS: Record<Language, string> = {
  english: "انگلیسی",
  german: "آلمانی",
};

export const CEFR_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
