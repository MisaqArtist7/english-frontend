import type { CefrLevel, Language } from "@/types/common";

export type PodcastStatus = "draft" | "published";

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
  status: PodcastStatus | string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  createdAt?: string;
}

export interface CreatePodcastPayload {
  title: string;
  slug: string;
  description?: string;
  transcription: string;
  audioUrl: string;
  coverImageUrl?: string;
  episodeNumber?: number;
  language: Language;
  level: CefrLevel;
  durationMinutes?: number;
  metaTitle?: string;
  metaDescription?: string;
  status?: PodcastStatus;
}

export type UpdatePodcastPayload = Partial<CreatePodcastPayload>;
