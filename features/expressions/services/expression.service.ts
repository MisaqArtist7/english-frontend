import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type {
  ExpressionItem,
  ExpressionType,
} from "../types/expression.types";

export const MOCK_EXPRESSIONS: ExpressionItem[] = [
  {
    id: 1,
    type: "idiom",
    phrase: "Break the ice",
    meaningFa: "یخِ جمع را شکستن؛ شروع کردن مکالمه در فضای رسمی یا ناآشنا",
    literalMeaningFa: "تحت‌اللفظی: یخ را شکستن",
    exampleSentence:
      "He told a lighthearted joke to break the ice at the start of the interview.",
    exampleMeaningFa:
      "او یک شوخی ملایم کرد تا در ابتدای مصاحبه یخِ فضا را بشکند.",
    language: "english",
    level: "B1",
    category: "work",
    status: "published",
  },
  {
    id: 2,
    type: "idiom",
    phrase: "Hit the nail on the head",
    meaningFa: "دقیقاً به هدف زدن؛ حرف درست و دقیق را گفتن",
    literalMeaningFa: "تحت‌اللفظی: دقیقاً روی سر میخ کوبیدن",
    exampleSentence:
      "You really hit the nail on the head when you pointed out the budget issue.",
    exampleMeaningFa:
      "وقتی به مشکل بودجه اشاره کردی، دقیقاً به هدف زدی.",
    language: "english",
    level: "B2",
    category: "ielts",
    status: "published",
  },
  {
    id: 3,
    type: "idiom",
    phrase: "A piece of cake",
    meaningFa: "مثل آب خوردن؛ کاری بسیار آسان",
    literalMeaningFa: "تحت‌اللفظی: یک تکه کیک",
    exampleSentence: "After all that practice, the speaking test was a piece of cake.",
    exampleMeaningFa: "بعد از آن همه تمرین، آزمون اسپیکینگ مثل آب خوردن بود.",
    language: "english",
    level: "A2",
    category: "daily",
    status: "published",
  },
  {
    id: 4,
    type: "idiom",
    phrase: "Once in a blue moon",
    meaningFa: "به‌ندرت؛ هر از گاهی خیلی کم",
    literalMeaningFa: "تحت‌اللفظی: یک بار در ماه آبی",
    exampleSentence: "We live in different cities, so we only meet once in a blue moon.",
    exampleMeaningFa: "در شهرهای مختلف زندگی می‌کنیم، پس خیلی به‌ندرت هم را می‌بینیم.",
    language: "english",
    level: "B1",
    category: "daily",
    status: "published",
  },
  {
    id: 101,
    type: "proverb",
    phrase: "Actions speak louder than words.",
    meaningFa: "عمل و رفتار انسان بسیار مهم‌تر از حرف و وعده‌های اوست.",
    literalMeaningFa: "معادل فارسی: دو صد گفته چون نیم کردار نیست",
    exampleSentence:
      "He keeps promising to study harder, but actions speak louder than words.",
    exampleMeaningFa:
      "مدام قول می‌دهد بیشتر درس بخواند، اما دو صد گفته چون نیم کردار نیست.",
    language: "english",
    level: "B1",
    category: "wisdom",
    status: "published",
  },
  {
    id: 102,
    type: "proverb",
    phrase: "Better late than never.",
    meaningFa: "انجام دادن کاری با تأخیر بهتر از هرگز انجام ندادن آن است.",
    literalMeaningFa: "معادل فارسی: دیر رسیدن بهتر از هرگز نرسیدن است",
    exampleSentence:
      "I started learning English at thirty, and I'm glad I did—better late than never!",
    exampleMeaningFa:
      "یادگیری انگلیسی را در ۳۰ سالگی شروع کردم و خوشحالم؛ دیر رسیدن بهتر از هرگز نرسیدن است!",
    language: "english",
    level: "A2",
    category: "daily",
    status: "published",
  },
  {
    id: 103,
    type: "proverb",
    phrase: "Practice makes perfect.",
    meaningFa: "تکرار و تمرین مداوم باعث مهارت و تسلط کامل می‌شود.",
    literalMeaningFa: "معادل فارسی: کار نیکو کردن از پر کردن است",
    exampleSentence:
      "Don't worry about your accent at first; practice makes perfect.",
    exampleMeaningFa:
      "اولش نگران لهجه‌ات نباش؛ کار نیکو کردن از پر کردن است.",
    language: "english",
    level: "A2",
    category: "wisdom",
    status: "published",
  },
  {
    id: 104,
    type: "proverb",
    phrase: "Every cloud has a silver lining.",
    meaningFa: "در دل هر سختی و اتفاق بد، نکته‌ای مثبت و امیدی نهفته است.",
    literalMeaningFa: "معادل فارسی: در ناامیدی بسی امید است، پایان شب سیه سپید است",
    exampleSentence:
      "Losing that job pushed me to build my own business—every cloud has a silver lining.",
    exampleMeaningFa:
      "از دست دادن آن شغل باعث شد کسب‌وکار خودم را بسازم؛ پایان شب سیه سپید است.",
    language: "english",
    level: "B2",
    category: "wisdom",
    status: "published",
  },
];

export async function getExpressions(filters?: {
  type?: ExpressionType;
  language?: Language;
  level?: CefrLevel;
  category?: string;
}): Promise<{ data: ExpressionItem[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.type) params.set("type", filters.type);
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  if (filters?.category) params.set("category", filters.category);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<ExpressionItem[]>(`/expressions${query}`);
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_EXPRESSIONS];
    if (filters?.type) {
      filtered = filtered.filter((e) => e.type === filters.type);
    }
    if (filters?.language) {
      filtered = filtered.filter((e) => e.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((e) => e.level === filters.level);
    }
    if (filters?.category) {
      filtered = filtered.filter((e) => e.category === filters.category);
    }
    return { data: filtered, isMock: true };
  }
}
