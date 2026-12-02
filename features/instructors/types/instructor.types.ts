import type { Language } from "@/types/common";

export interface InstructorUserSummary {
  id: number;
  fullName: string;
  avatarUrl: string | null;
}

export interface InstructorProfile {
  id: number;
  userId: number;
  headline: string;
  slug: string;
  bio: string;
  birthDate: string | null;
  age: number | null;
  languages: Language[];
  certificates: string[] | null;
  experienceYears: number;
  introVideoUrl: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  isVerified: boolean;
  user: InstructorUserSummary;
}
