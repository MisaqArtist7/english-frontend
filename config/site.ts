const isDev = process.env.NODE_ENV === "development";

export const siteConfig = {
  name: "وکالین",
  englishName: "Vocalin",
  description:
    "پلتفرم جامع آموزش زبان انگلیسی و آلمانی با اساتید تاییدشده، دوره‌های ویدیویی ساختاریافته، کلاس‌های آنلاین و جلسات مکالمه آزاد.",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (isDev
      ? "http://localhost:3000"
      : "https://english-frontend-snowy.vercel.app"),
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    (isDev
      ? "http://localhost:4000/api/v1"
      : "https://english-backend-gamma.vercel.app/api/v1"),
  navItems: [
    { label: "دوره‌ها", href: "/courses" },
    { label: "کلاس‌های آنلاین", href: "/live-classes" },
    { label: "مکالمه آزاد", href: "/discussions" },
    { label: "پادکست", href: "/podcasts" },
    { label: "تعیین سطح", href: "/placement-tests" },
    { label: "اساتید", href: "/instructors" },
  ],
} as const;
