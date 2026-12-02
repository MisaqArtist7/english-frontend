import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type { PodcastItem } from "../types/podcast.types";

export const MOCK_PODCASTS: PodcastItem[] = [
  {
    id: 1,
    title: "اپیزود ۱: اصطلاحات روزمره انگلیسی در محیط کار و سفر",
    slug: "everyday-english-idioms-ep-1",
    description:
      "در این اپیزود ۱۰ اصطلاح پرکاربرد که بومی‌زبان‌ها هر روز استفاده می‌کنند را با مثال‌های واقعی بررسی می‌کنیم.",
    transcription:
      "Welcome to Episode 1 of Lingua Podcast! Today we are exploring ten everyday English idioms that native speakers use at work and while traveling. Let's start with 'break the ice' — which means to initiate conversation in a friendly way...",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverImageUrl: null,
    episodeNumber: 1,
    language: "english",
    level: "B1",
    durationMinutes: 14,
    status: "published",
    metaTitle: "پادکست اصطلاحات روزمره انگلیسی - اپیزود ۱ | آکادمی زبان",
    metaDescription:
      "گوش دادن به پادکست آموزشی انگلیسی سطح B1 همراه با متن کامل (Transcription).",
  },
  {
    id: 2,
    title: "اپیزود ۲: مکالمه در کافه و رستوران به زبان آلمانی",
    slug: "german-cafe-conversations-ep-2",
    description:
      "چطور در آلمان و اتریش مودبانه سفارش بدهیم، صورت‌حساب بخواهیم و گپ کوتاه بزنیم.",
    transcription:
      "Hallo und herzlich willkommen! Heute üben wir typische Gespräche im Café. Zum Beispiel: 'Ich hätte gern einen Cappuccino und ein Stück Apfelkuchen, bitte.' und am Ende: 'Zahlen, bitte! Zusammen oder getrennt?'",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverImageUrl: null,
    episodeNumber: 2,
    language: "german",
    level: "A2",
    durationMinutes: 11,
    status: "published",
    metaTitle: "پادکست مکالمه در کافه به زبان آلمانی | آکادمی زبان",
    metaDescription:
      "آموزش شنیداری آلمانی سطح A2 با متن کامل برای سفارش در کافه و رستوران.",
  },
];

export async function getPodcasts(filters?: {
  language?: Language;
  level?: CefrLevel;
}): Promise<{ data: PodcastItem[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<PodcastItem[]>(`/podcasts${query}`);
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_PODCASTS];
    if (filters?.language) {
      filtered = filtered.filter((p) => p.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((p) => p.level === filters.level);
    }
    return { data: filtered, isMock: true };
  }
}

export async function getPodcastBySlug(
  slug: string,
): Promise<{ data: PodcastItem | null; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await apiRequest<PodcastItem>(`/podcasts/${slug}`);
    return { data, isMock: false };
  } catch {
    const found = MOCK_PODCASTS.find((p) => p.slug === slug) ?? null;
    return { data: found, isMock: true };
  }
}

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
