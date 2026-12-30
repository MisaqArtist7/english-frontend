import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type { SongItem } from "../types/song.types";

export const MOCK_SONGS: SongItem[] = [
  {
    id: 1,
    title: "Morning Coffee Walk",
    slug: "morning-coffee-walk",
    artist: "Vocalin Acoustic Studio",
    description:
      "آهنگ ملایم انگلیسی مخصوص سطح A2-B1 برای تمرین جملات روزمره، تلفظ متصل (Connected Speech) و واژگان احساسی.",
    lyrics: [
      "[00:00] Walking down the quiet street before the morning rain",
      "[00:14] Holding onto warm coffee to wash away the strain",
      "[00:28] Every little moment feels brand new when you slow down",
      "[00:42] Listening to the gentle rhythm of this waking town",
      "[00:56] Take a breath and let the melody carry you away",
      "[01:10] Tomorrow starts with all the simple words we learn today",
    ].join("\n"),
    translationFa: [
      "در خیابان آرام پیش از باران صبحگاهی قدم می‌زنم",
      "فنجان قهوه گرم را در دست دارم تا خستگی را بشوید و ببرد",
      "وقتی کمی آهسته‌تر می‌شوی، هر لحظه کوچک حس تازگی دارد",
      "به ریتم ملایم این شهرِ در حال بیدار شدن گوش می‌دهم",
      "نفسی عمیق بکش و بگذار ملودی تو را با خود ببرد",
      "فردا با تمام کلمات ساده‌ای شروع می‌شود که امروز یاد می‌گیریم",
    ].join("\n"),
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverImageUrl: null,
    language: "english",
    level: "B1",
    genre: "acoustic",
    durationMinutes: 4,
    status: "published",
  },
  {
    id: 2,
    title: "Lichter der Stadt (City Lights)",
    slug: "lichter-der-stadt",
    artist: "Berlin Indie Collective",
    description:
      "قطعه آرام آلمانی برای آشنایی با ریتم طبیعی جملات آلمانی و واژگان سطح A2.",
    lyrics: [
      "[00:00] Die Lichter der Stadt leuchten hell in der Nacht",
      "[00:16] Ein neuer Tag hat uns Hoffnung gebracht",
      "[00:32] Wir gehen zusammen den Weg durch den Wind",
      "[00:48] Und fühlen wie frei unsere Träume noch sind",
    ].join("\n"),
    translationFa: [
      "چراغ‌های شهر در دل شب روشن می‌درخشند",
      "یک روز جدید برای ما امید آورده است",
      "با هم در مسیر باد قدم می‌زنیم",
      "و حس می‌کنیم رویاهایمان چقدر هنوز آزادند",
    ].join("\n"),
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverImageUrl: null,
    language: "german",
    level: "A2",
    genre: "slow",
    durationMinutes: 3,
    status: "published",
  },
];

export async function getSongs(filters?: {
  language?: Language;
  level?: CefrLevel;
  genre?: string;
}): Promise<{ data: SongItem[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  if (filters?.genre) params.set("genre", filters.genre);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<SongItem[]>(`/songs${query}`);
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_SONGS];
    if (filters?.language) {
      filtered = filtered.filter((s) => s.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((s) => s.level === filters.level);
    }
    if (filters?.genre) {
      filtered = filtered.filter((s) => s.genre === filters.genre);
    }
    return { data: filtered, isMock: true };
  }
}

export async function getSongBySlug(
  slug: string,
): Promise<{ data: SongItem | null; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await apiRequest<SongItem>(`/songs/${slug}`);
    return { data, isMock: false };
  } catch {
    const found = MOCK_SONGS.find((s) => s.slug === slug) ?? null;
    return { data: found, isMock: true };
  }
}
