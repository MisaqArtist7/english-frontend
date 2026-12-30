import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type { FlashcardItem } from "../types/flashcard.types";

export const MOCK_FLASHCARDS: FlashcardItem[] = [
  {
    id: 1,
    word: "Resilient",
    phonetic: "/rɪˈzɪl.jənt/",
    partOfSpeech: "adjective",
    meaningFa: "تاب‌آور، مقاوم، انعطاف‌پذیر در برابر سختی‌ها",
    examples: [
      {
        sentence: "She proved to be remarkably resilient during difficult times.",
        translationFa: "او در دوران سخت ثابت کرد که به‌طور شگفت‌انگیزی تاب‌آور است.",
      },
      {
        sentence: "Small businesses need to stay resilient in a changing economy.",
        translationFa: "کسب‌وکارهای کوچک باید در اقتصاد متغیر مقاوم بمانند.",
      },
    ],
    language: "english",
    level: "B2",
    category: "ielts",
    status: "published",
  },
  {
    id: 2,
    word: "Eloquent",
    phonetic: "/ˈel.ə.kwənt/",
    partOfSpeech: "adjective",
    meaningFa: "شیوا، فصیح، خوش‌بیان",
    examples: [
      {
        sentence: "He gave an eloquent speech that moved the entire audience.",
        translationFa: "او سخنرانی شیوایی ارائه داد که تمام حضار را تحت تأثیر قرار داد.",
      },
      {
        sentence: "Reading widely helps you become more eloquent in English.",
        translationFa: "مطالعه گسترده به شما کمک می‌کند در انگلیسی خوش‌بیان‌تر شوید.",
      },
    ],
    language: "english",
    level: "C1",
    category: "academic",
    status: "published",
  },
  {
    id: 3,
    word: "Reliable",
    phonetic: "/rɪˈlaɪ.ə.bəl/",
    partOfSpeech: "adjective",
    meaningFa: "قابل اعتماد، مطمئن",
    examples: [
      {
        sentence: "Public transport in this city is clean and reliable.",
        translationFa: "حمل‌ونقل عمومی در این شهر تمیز و قابل اعتماد است.",
      },
      {
        sentence: "We are looking for a reliable partner for the new project.",
        translationFa: "ما به دنبال یک شریک قابل اعتماد برای پروژه جدید هستیم.",
      },
    ],
    language: "english",
    level: "B1",
    category: "work",
    status: "published",
  },
  {
    id: 4,
    word: "Zuverlässig",
    phonetic: "/ˈtsuː.fɛɐ̯ˌlɛ.sɪç/",
    partOfSpeech: "adjective",
    meaningFa: "قابل اعتماد، وظیفه‌شناس (آلمانی)",
    examples: [
      {
        sentence: "Mein Kollege ist sehr zuverlässig und immer pünktlich.",
        translationFa: "همکار من بسیار قابل اعتماد و همیشه وقت‌شناس است.",
      },
      {
        sentence: "Dieser Zug ist leider nicht immer zuverlässig.",
        translationFa: "این قطار متأسفانه همیشه قابل اعتماد نیست.",
      },
    ],
    language: "german",
    level: "B1",
    category: "work",
    status: "published",
  },
];

export async function getFlashcards(filters?: {
  language?: Language;
  level?: CefrLevel;
  category?: string;
}): Promise<{ data: FlashcardItem[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  if (filters?.category) params.set("category", filters.category);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<FlashcardItem[]>(`/flashcards${query}`);
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_FLASHCARDS];
    if (filters?.language) {
      filtered = filtered.filter((f) => f.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((f) => f.level === filters.level);
    }
    if (filters?.category) {
      filtered = filtered.filter((f) => f.category === filters.category);
    }
    return { data: filtered, isMock: true };
  }
}
