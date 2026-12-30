import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { Language } from "@/types/common";
import type { InstructorProfile } from "../types/instructor.types";

export const MOCK_INSTRUCTORS: InstructorProfile[] = [
  {
    id: 1,
    userId: 3,
    headline: "مدرس تخصصی آیلتس و زبان آلمانی (Goethe)",
    slug: "sara-mohammadi",
    bio: "بیش از ۷ سال سابقه تدریس دوره‌های آمادگی آزمون آیلتس آکادمیک و سطوح A1 تا C1 زبان آلمانی با تمرکز ویژه بر مهارت Speaking و نوشتار آکادمیک.",
    birthDate: "1994-05-12T00:00:00.000Z",
    age: 32,
    languages: ["english", "german"],
    certificates: ["CELTA", "Goethe C1", "IELTS 8.5"],
    experienceYears: 7,
    introVideoUrl: null,
    metaTitle: "سارا محمدی | مدرس آیلتس و زبان آلمانی",
    metaDescription:
      "مشاهده پروفایل و دوره‌های سارا محمدی، مدرس تاییدشده آیلتس و زبان آلمانی با مدارک CELTA و Goethe C1.",
    isVerified: true,
    user: {
      id: 3,
      fullName: "سارا محمدی",
      avatarUrl: "/images/instructors/instructor-sara.jpg",
    },
  },
  {
    id: 2,
    userId: 4,
    headline: "متخصص مکالمه کاربردی انگلیسی و انگلیسی تجاری",
    slug: "amir-hosseini",
    bio: "تمرکز بر رفع موانع مکالمه روزمره، مصاحبه‌های شغلی بین‌المللی و لهجه طبیعی با متدهای تمرین تعاملی و سناریوهای واقعی.",
    birthDate: "1991-09-20T00:00:00.000Z",
    age: 35,
    languages: ["english"],
    certificates: ["TESOL", "CPE"],
    experienceYears: 9,
    introVideoUrl: null,
    metaTitle: "امیر حسینی | مدرس مکالمه و Business English",
    metaDescription:
      "آشنایی با امیر حسینی، مدرس تاییدشده انگلیسی تجاری و مکالمه پیشرفته با ۹ سال سابقه تدریس.",
    isVerified: true,
    user: {
      id: 4,
      fullName: "امیر حسینی",
      avatarUrl: "/images/instructors/instructor-amir.jpg",
    },
  },
  {
    id: 3,
    userId: 5,
    headline: "مدرس آلمانی مهاجرتی و آمادگی آزمون TestDaF",
    slug: "niloufar-karimi",
    bio: "فارغ‌التحصیل ادبیات آلمانی با تجربه آماده‌سازی بیش از ۴۰۰ زبان‌آموز برای مهاجرت تحصیلی و کاری به آلمان و اتریش.",
    birthDate: "1995-02-08T00:00:00.000Z",
    age: 31,
    languages: ["german"],
    certificates: ["TestDaF TDN 5", "Goethe C2"],
    experienceYears: 6,
    introVideoUrl: null,
    metaTitle: "نیلوفر کریمی | مدرس زبان آلمانی و TestDaF",
    metaDescription:
      "دوره‌ها و سوابق نیلوفر کریمی، مدرس تاییدشده زبان آلمانی با مدرک Goethe C2 و تخصص در آزمون TestDaF.",
    isVerified: true,
    user: {
      id: 5,
      fullName: "نیلوفر کریمی",
      avatarUrl: "/images/instructors/instructor-niloufar.jpg",
    },
  },
];

export async function getInstructors(
  language?: Language,
): Promise<{ data: InstructorProfile[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const query = language ? `?language=${language}` : "";
  try {
    const data = await apiRequest<InstructorProfile[]>(`/instructors${query}`);
    return { data, isMock: false };
  } catch {
    const filtered = language
      ? MOCK_INSTRUCTORS.filter((item) => item.languages.includes(language))
      : MOCK_INSTRUCTORS;
    return { data: filtered, isMock: true };
  }
}

export async function getInstructorBySlug(
  slug: string,
): Promise<{ data: InstructorProfile | null; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await apiRequest<InstructorProfile>(`/instructors/${slug}`);
    return { data, isMock: false };
  } catch {
    const found = MOCK_INSTRUCTORS.find((item) => item.slug === slug) ?? null;
    return { data: found, isMock: true };
  }
}
