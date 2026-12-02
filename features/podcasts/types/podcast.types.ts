import type { CefrLevel, Language } from "@/types/common";

export interface PodcastItem {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  transcription: string;
  audioUrl: string;
  coverImageUrl: string | null;
  episodeNumber: number | null;
  language: Language;
  level: CefrLevel;
  durationMinutes: number | null;
  status: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
}
