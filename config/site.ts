export const siteConfig = {
  name: "آکادمی زبان",
  englishName: "Lingua Academy",
  description:
    "پلتفرم جامع آموزش زبان انگلیسی و آلمانی با اساتید تاییدشده، دوره‌های ویدیویی ساختاریافته، کلاس‌های آنلاین و جلسات مکالمه آزاد.",
  apiBaseUrl:
    process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001/api/v1",
  navItems: [
    { label: "خانه", href: "/" },
    { label: "دوره‌های ضبط‌شده", href: "/courses" },
    { label: "اساتید", href: "/instructors" },
  ],
} as const;
