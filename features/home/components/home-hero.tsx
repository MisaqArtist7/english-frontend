import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  ClipboardCheck,
  GraduationCap,
  Headphones,
  Layers,
  MessageSquare,
  Music,
  Quote,
  Sparkles,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CourseCard, type CourseSummary } from "@/features/courses";
import { InstructorCard, type InstructorProfile } from "@/features/instructors";
import { HeroSearch } from "./hero-search";

const FREE_RESOURCES = [
  {
    title: "پادکست‌های آموزشی",
    subtitle: "تقویت شنیداری با متن کامل",
    href: "/podcasts",
    banner: "/images/banners/podcast-section.webp",
    imagePosition: "object-center",
    icon: Headphones,
    iconBg:
      "bg-sky-700/12 text-sky-700 dark:text-sky-400 group-hover:bg-sky-700 group-hover:text-white",
  },
  {
    title: "کتاب‌های داستانی",
    subtitle: "مطالعه و دانلود PDF سطح‌بندی‌شده",
    href: "/books",
    banner: "/images/banners/books-section.webp",
    imagePosition: "object-center",
    icon: BookOpen,
    iconBg:
      "bg-emerald-700/12 text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-700 group-hover:text-white",
  },
  {
    title: "فلش‌کارت واژگان",
    subtitle: "مرور سه‌بعدی کلمات با مثال",
    href: "/flashcards",
    banner: "/images/banners/vocab-section.webp",
    imagePosition: "object-[50%_60%]",
    icon: Layers,
    iconBg:
      "bg-amber-700/12 text-amber-700 dark:text-amber-400 group-hover:bg-amber-700 group-hover:text-white",
  },
  {
    title: "اصطلاحات و Chunks",
    subtitle: "عبارات آماده و کاربردی مکالمه",
    href: "/idioms",
    banner: "/images/banners/idioms&chunks-section.webp",
    imagePosition: "object-center",
    icon: Sparkles,
    iconBg:
      "bg-violet-700/12 text-violet-700 dark:text-violet-400 group-hover:bg-violet-700 group-hover:text-white",
  },
  {
    title: "ضرب‌المثل‌ها",
    subtitle: "با معادل دقیق فارسی و مثال",
    href: "/proverbs",
    banner: "/images/banners/proverbs-section.webp",
    imagePosition: "object-center",
    icon: Quote,
    iconBg:
      "bg-rose-700/12 text-rose-700 dark:text-rose-400 group-hover:bg-rose-700 group-hover:text-white",
  },
  {
    title: "موسیقی با متن",
    subtitle: "یادگیری زبان با لیریکس و ترجمه",
    href: "/music",
    banner: "/images/banners/music-section.webp",
    imagePosition: "object-center",
    icon: Music,
    iconBg:
      "bg-fuchsia-700/12 text-fuchsia-700 dark:text-fuchsia-400 group-hover:bg-fuchsia-700 group-hover:text-white",
  },
] as const;

const PLATFORM_MODULES = [
  {
    title: "کلاس‌های آنلاین (گروهی و خصوصی)",
    description:
      "برنامه‌ریزی کلاسی منظم با ظرفیت مشخص، لینک جلسه آنلاین و پیگیری جلسات.",
    href: "/live-classes",
    icon: Video,
  },
  {
    title: "جلسات مکالمه آزاد (Free Discussion)",
    description:
      "تمرین مکالمه گروهی با اساتید تاییدشده و امکان رزرو با اعتبار رایگان.",
    href: "/discussions",
    icon: MessageSquare,
  },
  {
    title: "پادکست‌های آموزشی با متن کامل",
    description:
      "اپیزودهای صوتی انگلیسی و آلمانی همراه با متن کامل (Transcription) برای تقویت شنیداری.",
    href: "/podcasts",
    icon: Headphones,
  },
  {
    title: "آزمون تعیین سطح هوشمند",
    description:
      "تعیین سطح خودکار از A1 تا C2 برای زبان انگلیسی و آلمانی و پیشنهاد مسیر یادگیری.",
    href: "/placement-tests",
    icon: ClipboardCheck,
  },
  {
    title: "مربی هوش مصنوعی (AI Tutor)",
    description:
      "تمرین مکالمه و Writing انگلیسی و آلمانی با اصلاح فوری غلط‌های گرامری به فارسی.",
    href: "/ai-tutor",
    icon: Bot,
  },
];

export function HomeHero({
  courses,
  instructors,
}: {
  courses: CourseSummary[];
  instructors: InstructorProfile[];
}) {
  return (
    <div className="space-y-20 pb-20">
      <section className="relative overflow-hidden border-b border-border/60 bg-background">
        <div className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-primary/8 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 size-80 rounded-full bg-primary/6 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="space-y-7 text-right lg:col-span-6">
            <h1 className="text-3xl font-extrabold leading-[1.45] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
              <span className="relative ml-2 inline-block border border-primary/35 bg-primary/10 px-3 py-0.5 text-primary">
                <span className="absolute -top-1 -right-1 size-1.5 bg-primary" />
                <span className="absolute -top-1 -left-1 size-1.5 bg-primary" />
                <span className="absolute -bottom-1 -right-1 size-1.5 bg-primary" />
                <span className="absolute -bottom-1 -left-1 size-1.5 bg-primary" />
                یادگیری زبان
              </span>
              رو همین امروز شروع کن و مسیر آینده‌ات رو بساز!
            </h1>

            <p className="max-w-xl text-sm leading-8 text-muted-foreground sm:text-base">
              با دوره‌های ساختاریافته انگلیسی و آلمانی، اساتید تاییدشده
              بین‌المللی و پیش‌نمایش رایگان جلسات، قدم‌به‌قدم تا تسلط کامل و
              موفقیت در آزمون‌های آیلتس و گوته در کنار تو هستیم.
            </p>

            <HeroSearch />

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-medium text-muted-foreground sm:text-sm">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-primary" />
                <span>سطوح A1 تا C2</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-primary" />
                <span>آموزش ویژه آیلتس و مهاجرت</span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="size-4 text-primary" />
                <span>اساتید تاییدشده</span>
              </div>
            </div>
          </div>

          <div className="relative flex justify-center lg:col-span-6">
            <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-border/60 bg-card p-3 shadow-lg shadow-primary/5">
              <Image
                src="/images/hero/hojjat.webp"
                alt="حجت پور همتی، مدرس زبان انگلیسی و آلمانی"
                width={1024}
                height={768}
                priority
                className="h-auto w-full rounded-2xl object-cover"
              />
              <div className="absolute right-6 bottom-6 hidden items-center gap-2.5 rounded-2xl border border-border/80 bg-card/95 px-4 py-2.5 shadow-md backdrop-blur-md sm:flex">
                <span className="flex size-8 items-center justify-center rounded-xl bg-primary/12 text-primary">
                  <Sparkles className="size-4" />
                </span>
                <div className="text-right">
                  <p className="text-xs font-bold text-foreground">
                    حجت پور همتی
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    مدرس زبان انگلیسی و آلمانی
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Free Resources Banner Cards (Model 2: Visual Banner Grid) */}
      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              <h2 className="text-xl font-extrabold sm:text-2xl">
                منابع رایگان یادگیری
              </h2>
              <Badge
                variant="secondary"
                className="rounded-full bg-primary/10 px-2.5 text-[11px] font-bold text-primary"
              >
                ۱۰۰٪ رایگان
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground sm:text-sm">
              دسته‌بندی ابزارها و محتوای رایگان برای تقویت روزانه زبان انگلیسی و
              آلمانی
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FREE_RESOURCES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
              >
                <div className="relative aspect-[16/8] w-full overflow-hidden bg-muted">
                  <Image
                    src={item.banner}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className={`object-cover transition-transform duration-500 group-hover:scale-105 ${item.imagePosition}`}
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-black/5 to-transparent"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                    رایگان
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-105 ${item.iconBg}`}
                    >
                      <Icon className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-extrabold text-foreground transition-colors group-hover:text-primary">
                        {item.title}
                      </h3>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowLeft className="size-4 shrink-0 text-muted-foreground transition-all duration-200 group-hover:-translate-x-1 group-hover:text-primary" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              <h2 className="text-xl font-extrabold sm:text-2xl">
                جدیدترین دوره‌های آموزشی
              </h2>
            </div>
            <p className="text-xs text-muted-foreground sm:text-sm">
              دوره‌های ویدیویی پروژه‌محور و ساختاریافته برای زبان انگلیسی و
              آلمانی
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/courses" />}
            className="gap-1.5 text-primary hover:bg-primary/10 hover:text-primary"
          >
            مشاهده همه دوره‌ها
            <ArrowLeft className="size-4" />
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.slice(0, 3).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="h-5 w-1.5 rounded-full bg-primary" />
              <h2 className="text-xl font-extrabold sm:text-2xl">
                اساتید تاییدشده آکادمی
              </h2>
            </div>
            <p className="text-xs text-muted-foreground sm:text-sm">
              یادگیری در کنار مدرسین مجرب با مدارک معتبر CELTA، TESOL و Goethe
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/instructors" />}
            className="gap-1.5 text-primary hover:bg-primary/10 hover:text-primary"
          >
            همه اساتید
            <ArrowLeft className="size-4" />
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {instructors.slice(0, 3).map((instructor) => (
            <InstructorCard key={instructor.id} instructor={instructor} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="h-5 w-1.5 rounded-full bg-primary" />
            <h2 className="text-xl font-extrabold sm:text-2xl">
              سایر بخش‌های آموزشی پلتفرم
            </h2>
          </div>
          <p className="text-xs text-muted-foreground sm:text-sm">
            از کلاس‌های زنده و مکالمه آزاد تا پادکست با متن کامل و آزمون تعیین
            سطح CEFR
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.title} href={item.href} className="block">
                <Card className="group h-full border-border/80 bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
                  <CardHeader className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="size-5" />
                      </span>
                      <Badge className="bg-primary/12 text-primary">فعال</Badge>
                    </div>
                    <CardTitle className="text-sm font-bold leading-snug group-hover:text-primary">
                      {item.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
