import { cacheLife } from "next/cache";
import { apiRequest } from "@/lib/api-client";
import type { CefrLevel, Language } from "@/types/common";
import type { CourseDetail, CourseSummary } from "../types/course.types";

export const MOCK_COURSES: CourseDetail[] = [
  {
    id: 1,
    title: "مسترکلاس Speaking آیلتس (نمره ۷.۵ به بالا)",
    slug: "ielts-speaking-master",
    description:
      "آموزش گام‌به‌گام ساختار پاسخ‌دهی در هر سه بخش مصاحبه آیلتس، گسترش دامنه واژگان، اصلاح اشتباهات پرتکرار و تحلیل نمونه‌مصاحبه‌های واقعی.",
    thumbnailUrl: "/images/courses/course-ielts.jpg",
    language: "english",
    level: "B2",
    price: 1500000,
    discountPrice: 1050000,
    finalPrice: 1050000,
    savingsAmount: 450000,
    discountPercent: 30,
    lessonsCount: 4,
    isEnrolled: false,
    metaTitle: "دوره مسترکلاس Speaking آیلتس | وکالین",
    metaDescription:
      "یادگیری تکنیک‌های حرفه‌ای IELTS Speaking با تمرین‌های عملی و پیش‌نمایش رایگان جلسات اول.",
    instructor: {
      id: 1,
      slug: "sara-mohammadi",
      headline: "مدرس تخصصی آیلتس و زبان آلمانی (Goethe)",
      user: { id: 3, fullName: "سارا محمدی", avatarUrl: "/images/instructors/instructor-sara.jpg" },
    },
    lessons: [
      {
        id: 1,
        title: "آشنایی با معیارهای نمره‌دهی ممتحن آیلتس",
        slug: "ielts-band-descriptors",
        description: "مرور دقیق ۴ معیار اصلی Fluency، Lexical Resource، Grammar و Pronunciation.",
        isFreePreview: true,
        videoUrl: "https://example.com/preview-ielts-1.mp4",
        attachmentUrl: "https://example.com/ielts-checklist.pdf",
        durationMinutes: 18,
        sortOrder: 1,
        isLocked: false,
      },
      {
        id: 2,
        title: "تکنیک‌های پاسخ‌دهی حرفه‌ای در Part 1",
        slug: "part-1-strategies",
        description: "چگونه بدون حفظ کردن، پاسخ‌های طبیعی و ساختارمند ارائه دهیم.",
        isFreePreview: false,
        videoUrl: null,
        attachmentUrl: null,
        durationMinutes: 26,
        sortOrder: 2,
        isLocked: true,
      },
      {
        id: 3,
        title: "مدیریت ۲ دقیقه طلایی Cue Card در Part 2",
        slug: "part-2-cue-card",
        description: "نقشه ذهنی ۱ دقیقه‌ای و تکنیک داستان‌پردازی روان.",
        isFreePreview: false,
        videoUrl: null,
        attachmentUrl: null,
        durationMinutes: 32,
        sortOrder: 3,
        isLocked: true,
      },
      {
        id: 4,
        title: "تحلیل سوالات انتزاعی و بحث عمیق در Part 3",
        slug: "part-3-abstract-discussion",
        description: "ساختارهای استدلالی و عبارات پیوندی سطح C1.",
        isFreePreview: false,
        videoUrl: null,
        attachmentUrl: null,
        durationMinutes: 29,
        sortOrder: 4,
        isLocked: true,
      },
    ],
  },
  {
    id: 2,
    title: "زبان آلمانی از صفر تا A2 (مناسب مهاجرت)",
    slug: "german-zero-to-a2",
    description:
      "شروع اصولی زبان آلمانی با تلفظ استاندارد، گرامر کاربردی (آرتیکل‌ها، صرف افعال و ساختار جمله) و مکالمات ضروری زندگی در آلمان.",
    thumbnailUrl: "/images/courses/course-german.jpg",
    language: "german",
    level: "A1",
    price: 1800000,
    discountPrice: 1440000,
    finalPrice: 1440000,
    savingsAmount: 360000,
    discountPercent: 20,
    lessonsCount: 3,
    isEnrolled: false,
    metaTitle: "دوره زبان آلمانی از صفر تا A2 | وکالین",
    metaDescription:
      "آموزش کامل زبان آلمانی سطح A1 و A2 ویژه مهاجرت تحصیلی و کاری با تمرین‌های صوتی و ویدیویی.",
    instructor: {
      id: 3,
      slug: "niloufar-karimi",
      headline: "مدرس آلمانی مهاجرتی و آمادگی آزمون TestDaF",
      user: { id: 5, fullName: "نیلوفر کریمی", avatarUrl: "/images/instructors/instructor-niloufar.jpg" },
    },
    lessons: [
      {
        id: 5,
        title: "الفبا، قواعد تلفظ و معرفی خود به آلمانی",
        slug: "german-pronunciation-intro",
        description: "تلفظ صحیح حروف ترکیبی آلمانی و اولین مکالمه معرفی.",
        isFreePreview: true,
        videoUrl: "https://example.com/preview-german-1.mp4",
        attachmentUrl: "https://example.com/german-alphabet.pdf",
        durationMinutes: 22,
        sortOrder: 1,
        isLocked: false,
      },
      {
        id: 6,
        title: "راز تسلط بر آرتیکل‌ها (der, die, das)",
        slug: "german-articles-mastery",
        description: "الگوهای شناخت جنسیت اسم‌ها و تکنیک‌های به خاطر سپاری سریع.",
        isFreePreview: false,
        videoUrl: null,
        attachmentUrl: null,
        durationMinutes: 28,
        sortOrder: 2,
        isLocked: true,
      },
      {
        id: 7,
        title: "مکالمات روزمره در اداره، خرید و حمل‌ونقل",
        slug: "daily-life-conversations",
        description: "دیالوگ‌های واقعی برای زندگی روزمره در شهرهای آلمانی‌زبان.",
        isFreePreview: false,
        videoUrl: null,
        attachmentUrl: null,
        durationMinutes: 35,
        sortOrder: 3,
        isLocked: true,
      },
    ],
  },
  {
    id: 3,
    title: "انگلیسی تجاری و مصاحبه‌های شغلی بین‌المللی",
    slug: "business-english-interviews",
    description:
      "آمادگی کامل برای جلسات کاری، نوشتن ایمیل‌های حرفه‌ای، ارائه پروژه و پاسخ به سوالات چالشی مصاحبه‌های بین‌المللی.",
    thumbnailUrl: "/images/courses/course-business.jpg",
    language: "english",
    level: "B1",
    price: 1250000,
    discountPrice: null,
    finalPrice: 1250000,
    savingsAmount: 0,
    discountPercent: 0,
    lessonsCount: 3,
    isEnrolled: false,
    metaTitle: "دوره انگلیسی تجاری و مصاحبه شغلی | وکالین",
    metaDescription:
      "تسلط بر مکاتبات و مکالمات محیط کار بین‌المللی و مصاحبه‌های شغلی به زبان انگلیسی.",
    instructor: {
      id: 2,
      slug: "amir-hosseini",
      headline: "متخصص مکالمه کاربردی انگلیسی و انگلیسی تجاری",
      user: { id: 4, fullName: "امیر حسینی", avatarUrl: "/images/instructors/instructor-amir.jpg" },
    },
    lessons: [
      {
        id: 8,
        title: "معرفی حرفه‌ای خود در مصاحبه (Tell me about yourself)",
        slug: "tell-me-about-yourself",
        description: "ساختار Present-Past-Future برای شروع قدرتمند در مصاحبه.",
        isFreePreview: true,
        videoUrl: "https://example.com/preview-biz-1.mp4",
        attachmentUrl: null,
        durationMinutes: 16,
        sortOrder: 1,
        isLocked: false,
      },
      {
        id: 9,
        title: "اصول نگارش ایمیل‌های رسمی و نیمه‌رسمی",
        slug: "professional-email-writing",
        description: "قالب‌های آماده برای پیگیری، درخواست و گزارش‌دهی.",
        isFreePreview: false,
        videoUrl: null,
        attachmentUrl: null,
        durationMinutes: 24,
        sortOrder: 2,
        isLocked: true,
      },
      {
        id: 10,
        title: "مدیریت جلسات آنلاین و مذاکره حقوق",
        slug: "meetings-and-negotiation",
        description: "عبارات دیپلماتیک برای موافقت، مخالفت و مذاکره حرفه‌ای.",
        isFreePreview: false,
        videoUrl: null,
        attachmentUrl: null,
        durationMinutes: 30,
        sortOrder: 3,
        isLocked: true,
      },
    ],
  },
];

export async function getCourses(filters?: {
  language?: Language;
  level?: CefrLevel;
}): Promise<{ data: CourseSummary[]; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  const params = new URLSearchParams();
  if (filters?.language) params.set("language", filters.language);
  if (filters?.level) params.set("level", filters.level);
  const query = params.toString() ? `?${params.toString()}` : "";

  try {
    const data = await apiRequest<CourseSummary[]>(`/courses${query}`);
    return { data, isMock: false };
  } catch {
    let filtered = [...MOCK_COURSES];
    if (filters?.language) {
      filtered = filtered.filter((c) => c.language === filters.language);
    }
    if (filters?.level) {
      filtered = filtered.filter((c) => c.level === filters.level);
    }
    return { data: filtered, isMock: true };
  }
}

export async function getCourseBySlug(
  slug: string,
  token?: string | null,
): Promise<{ data: CourseDetail | null; isMock: boolean }> {
  "use cache";
  cacheLife("minutes");

  try {
    const data = await apiRequest<CourseDetail>(`/courses/${slug}`, {
      token,
    });
    return { data, isMock: false };
  } catch {
    const found = MOCK_COURSES.find((c) => c.slug === slug) ?? null;
    return { data: found, isMock: true };
  }
}
