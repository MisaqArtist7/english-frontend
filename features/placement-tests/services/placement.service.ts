import { cacheLife } from "next/cache";
import { apiRequest, shouldUseDevMockFallback } from "@/lib/api-client";
import type { Language } from "@/types/common";
import type {
  PlacementAttempt,
  PlacementTestDetail,
  PlacementTestSummary,
  SubmitPlacementResponse,
} from "../types/placement.types";

export const MOCK_PLACEMENT_TESTS: PlacementTestDetail[] = [
  {
    id: 1,
    title: "آزمون تعیین سطح جامع زبان انگلیسی (CEFR)",
    slug: "general-english-placement",
    description:
      "ارزیابی سریع گرامر، واژگان و درک مطلب انگلیسی برای تعیین دقیق سطح شما از A1 تا C2.",
    language: "english",
    durationMinutes: 15,
    isActive: true,
    questionsCount: 4,
    questions: [
      {
        id: 1,
        questionText: "She _____ to London three times this year.",
        options: ["has been", "have been", "was going", "is been"],
        points: 1,
        sortOrder: 1,
      },
      {
        id: 2,
        questionText: "If I _____ more free time, I would learn German too.",
        options: ["have", "had", "will have", "am having"],
        points: 1,
        sortOrder: 2,
      },
      {
        id: 3,
        questionText:
          "By the time we arrived at the station, the train _____.",
        options: [
          "already left",
          "has already left",
          "had already left",
          "was leaving",
        ],
        points: 2,
        sortOrder: 3,
      },
      {
        id: 4,
        questionText:
          "Not only _____ the presentation well, but she also answered every question fluently.",
        options: [
          "she delivered",
          "did she deliver",
          "she did deliver",
          "delivered she",
        ],
        points: 2,
        sortOrder: 4,
      },
    ],
  },
  {
    id: 2,
    title: "آزمون تعیین سطح زبان آلمانی (A1 تا C1)",
    slug: "general-german-placement",
    description:
      "سنجش تسلط بر آرتیکل‌ها، ساختار جمله و افعال زبان آلمانی با نتیجه آنی.",
    language: "german",
    durationMinutes: 15,
    isActive: true,
    questionsCount: 3,
    questions: [
      {
        id: 5,
        questionText: "Ich komme _____ dem Iran und wohne jetzt in Berlin.",
        options: ["von", "aus", "bei", "nach"],
        points: 1,
        sortOrder: 1,
      },
      {
        id: 6,
        questionText: "Gestern _____ wir einen interessanten Film gesehen.",
        options: ["sind", "haben", "waren", "hatten"],
        points: 1,
        sortOrder: 2,
      },
      {
        id: 7,
        questionText: "Obwohl es stark regnete, _____ er spazieren.",
        options: ["ging", "geht", "gegangen", "gehen"],
        points: 2,
        sortOrder: 3,
      },
    ],
  },
];

export async function getPlacementTests(
  language?: Language,
): Promise<{ data: PlacementTestSummary[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const query = language ? `?language=${language}` : "";
  try {
    const data = await apiRequest<PlacementTestSummary[]>(
      `/placement-tests${query}`,
    );
    return { data, isMock: false };
  } catch {
    if (!shouldUseDevMockFallback()) {
      return { data: [], isMock: false };
    }
    const filtered = language
      ? MOCK_PLACEMENT_TESTS.filter((t) => t.language === language)
      : MOCK_PLACEMENT_TESTS;
    return { data: filtered, isMock: true };
  }
}

export async function getPlacementTestBySlug(
  slug: string,
): Promise<{ data: PlacementTestDetail | null; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await apiRequest<PlacementTestDetail>(
      `/placement-tests/${slug}`,
    );
    return { data, isMock: false };
  } catch {
    if (!shouldUseDevMockFallback()) {
      return { data: null, isMock: false };
    }
    const found = MOCK_PLACEMENT_TESTS.find((t) => t.slug === slug) ?? null;
    return { data: found, isMock: true };
  }
}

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
