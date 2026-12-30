import type { CefrLevel, Language } from "@/types/common";

export type SongStatus = "draft" | "published";
export type SongGenre =
  | "pop"
  | "rock"
  | "acoustic"
  | "slow"
  | "indie"
  | "hiphop";

export const SONG_GENRE_LABELS: Record<SongGenre, string> = {
  pop: "پاپ (Pop)",
  rock: "راک (Rock)",
  acoustic: "آکوستیک",
  slow: "ملایم (Slow)",
  indie: "ایندی (Indie)",
  hiphop: "هیپ‌هاپ",
};

export interface SongItem {
  id: number;
  title: string;
  slug: string;
  artist: string;
  description: string | null;
  lyrics: string;
  translationFa: string | null;
  audioUrl: string;
  coverImageUrl: string | null;
  language: Language;
  level: CefrLevel;
  genre: SongGenre | string;
  durationMinutes: number | null;
  status: SongStatus | string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAt?: string;
}

export interface CreateSongPayload {
  title: string;
  slug: string;
  artist: string;
  description?: string;
  lyrics: string;
  translationFa?: string;
  audioUrl: string;
  coverImageUrl?: string;
  language?: Language;
  level?: CefrLevel;
  genre?: SongGenre;
  durationMinutes?: number;
  metaTitle?: string;
  metaDescription?: string;
  status?: SongStatus;
}

export type UpdateSongPayload = Partial<CreateSongPayload>;
