export const siteConfig = {
  name: "وکالین",
  englishName: "Vocalin",
  description:
    "پلتفرم جامع آموزش زبان انگلیسی و آلمانی با اساتید تاییدشده، دوره‌های ویدیویی ساختاریافته، کلاس‌های آنلاین و جلسات مکالمه آزاد.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1",
  navItems: [
    { label: "دوره‌ها", href: "/courses" },
    { label: "کلاس‌های آنلاین", href: "/live-classes" },
    { label: "مکالمه آزاد", href: "/discussions" },
    { label: "پادکست", href: "/podcasts" },
    { label: "تعیین سطح", href: "/placement-tests" },
    { label: "مربی AI", href: "/ai-tutor" },
    { label: "اساتید", href: "/instructors" },
  ],
} as const;
