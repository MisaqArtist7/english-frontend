import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type { LiveClassItem, LiveClassType } from "../types/live-class.types";

export const MOCK_LIVE_CLASSES: LiveClassItem[] = [
  {
    id: 1,
    title: "دوره فشرده آنلاین آیلتس (گروهی - ۱۲ جلسه)",
    slug: "ielts-intensive-cohort",
    classType: "group",
    language: "english",
    level: "B2",
    maxCapacity: 10,
    enrolledCount: 7,
    remainingCapacity: 3,
    totalSessions: 12,
    scheduleDescription: "شنبه و سه‌شنبه ساعت ۱۹:۰۰ تا ۲۰:۳۰",
    startsAt: "2026-12-15T15:30:00.000Z",
    endsAt: "2027-01-25T17:00:00.000Z",
    meetingUrl: null,
    price: 3200000,
    discountPrice: 2560000,
    finalPrice: 2560000,
    savingsAmount: 640000,
    discountPercent: 20,
    status: "open",
    isEnrolled: false,
    metaTitle: "کلاس آنلاین فشرده آیلتس | وکالین",
    metaDescription:
      "کلاس زنده گروهی آمادگی آیلتس در ۱۲ جلسه با ظرفیت محدود و تمرین مستقیم Speaking و Writing.",
    instructor: {
      id: 1,
      slug: "sara-mohammadi",
      headline: "مدرس تخصصی آیلتس و زبان آلمانی",
      user: {
        id: 3,
        fullName: "سارا محمدی",
        avatarUrl: "/images/instructors/instructor-sara.jpg",
      },
    },
  },
  {
    id: 2,
    title: "کلاس خصوصی مکالمه آلمانی ویژه مصاحبه سفارت",
    slug: "german-embassy-private",
    classType: "private",
    language: "german",
    level: "B1",
    maxCapacity: 1,
    enrolledCount: 0,
    remainingCapacity: 1,
    totalSessions: 8,
    scheduleDescription: "زمان‌بندی منعطف با هماهنگی استاد",
    startsAt: "2026-12-18T14:00:00.000Z",
    endsAt: "2027-01-18T15:30:00.000Z",
    meetingUrl: null,
    price: 4500000,
    discountPrice: null,
    finalPrice: 4500000,
    savingsAmount: 0,
    discountPercent: 0,
    status: "open",
    isEnrolled: false,
    metaTitle: "کلاس خصوصی آلمانی مصاحبه سفارت | وکالین",
    metaDescription:
      "شبیه‌سازی کامل مصاحبه سفارت آلمان و تمرین مکالمه سطح B1 به صورت خصوصی.",
    instructor: {
      id: 3,
      slug: "niloufar-karimi",
      headline: "مدرس آلمانی مهاجرتی و TestDaF",
      user: {
        id: 5,
        fullName: "نیلوفر کریمی",
        avatarUrl: "/images/instructors/instructor-niloufar.jpg",
      },
    },
  },
  {
    id: 3,
    title: "کلاس گروهی مکالمه انگلیسی تجاری (Business Fluency)",
    slug: "business-english-live-group",
    classType: "group",
    language: "english",
    level: "C1",
    maxCapacity: 8,
    enrolledCount: 5,
    remainingCapacity: 3,
    totalSessions: 10,
    scheduleDescription: "یکشنبه و چهارشنبه ساعت ۲۰:۰۰ تا ۲۱:۳۰",
    startsAt: "2026-12-20T16:30:00.000Z",
    endsAt: "2027-01-28T18:00:00.000Z",
    meetingUrl: null,
    price: 2900000,
    discountPrice: 2465000,
    finalPrice: 2465000,
    savingsAmount: 435000,
    discountPercent: 15,
    status: "open",
    isEnrolled: false,
    metaTitle: "کلاس آنلاین انگلیسی تجاری | وکالین",
    metaDescription:
      "تمرین زنده جلسات کاری، مذاکره و ارائه به زبان انگلیسی در گروه کوچک.",
    instructor: {
      id: 2,
      slug: "amir-hosseini",
      headline: "متخصص مکالمه کاربردی و انگلیسی تجاری",
      user: {
        id: 4,
        fullName: "امیر حسینی",
        avatarUrl: "/images/instructors/instructor-amir.jpg",
      },
    },
  },
];

export async function getLiveClasses(filters?: {
  language?: Language;
  level?: CefrLevel;
  classType?: LiveClassType;
}): Promise<{ data: LiveClassItem[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  if (filters?.classType) params.set("classType", filters.classType);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<LiveClassItem[]>(`/live-classes${query}`);
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_LIVE_CLASSES];
    if (filters?.language) {
      filtered = filtered.filter((c) => c.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((c) => c.level === filters.level);
    }
    if (filters?.classType) {
      filtered = filtered.filter((c) => c.classType === filters.classType);
    }
    return { data: filtered, isMock: true };
  }
}

export async function getLiveClassBySlug(
  slug: string,
): Promise<{ data: LiveClassItem | null; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await apiRequest<LiveClassItem>(`/live-classes/${slug}`);
    return { data, isMock: false };
  } catch {
    const found = MOCK_LIVE_CLASSES.find((c) => c.slug === slug) ?? null;
    return { data: found, isMock: true };
  }
}

export async function getMyLiveClassEnrollments(
  token: string,
): Promise<LiveClassItem[]> {
  return apiRequest<LiveClassItem[]>("/live-classes/my-enrollments", { token });
}

export async function createLiveClass(
  token: string,
  payload: Record<string, unknown>,
) {
  return apiRequest<LiveClassItem>("/live-classes", {
    method: "POST",
    token,
    body: payload,
  });
}
