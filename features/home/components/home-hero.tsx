import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Globe,
  Headphones,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CourseCard, type CourseSummary } from "@/features/courses";
import { InstructorCard, type InstructorProfile } from "@/features/instructors";

const UPCOMING_MODULES = [
  {
    title: "کلاس‌های آنلاین (گروهی و خصوصی)",
    description:
      "برنامه‌ریزی کلاسی منظم با ظرفیت مشخص، لینک جلسه آنلاین و پیگیری جلسات.",
    icon: Video,
  },
  {
    title: "جلسات مکالمه آزاد (Free Discussion)",
    description:
      "تمرین مکالمه گروهی با اساتید تاییدشده و امکان رزرو با اعتبار رایگان.",
    icon: MessageSquare,
  },
  {
    title: "پادکست‌های آموزشی با متن کامل",
    description:
      "اپیزودهای صوتی انگلیسی و آلمانی همراه با متن کامل (Transcription) برای تقویت شنیداری.",
    icon: Headphones,
  },
  {
    title: "آزمون تعیین سطح هوشمند",
    description:
      "تعیین سطح خودکار از A1 تا C2 برای زبان انگلیسی و آلمانی و پیشنهاد مسیر یادگیری.",
    icon: ClipboardCheck,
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
    <div className="space-y-16 pb-16">
      <section className="border-b border-border bg-accent/35">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 sm:py-24">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Sparkles className="size-3.5 text-primary" />
            پلتفرم تخصصی آموزش زبان انگلیسی و آلمانی
          </Badge>

          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl">
            مسیر هوشمند یادگیری{" "}
            <span className="text-primary">انگلیسی و آلمانی</span> با اساتید
            تاییدشده
          </h1>

          <p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            از دوره‌های ویدیویی ساختاریافته بر اساس سطوح CEFR (A1 تا C2) و
            پیش‌نمایش رایگان جلسات تا کلاس‌های زنده و جلسات مکالمه آزاد، همه در
            یک پلتفرم یکپارچه.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button size="lg" render={<Link href="/courses" />} className="gap-2">
              <BookOpen className="size-4" />
              مشاهده دوره‌های ضبط‌شده
            </Button>
            <Button
              size="lg"
              variant="outline"
              render={<Link href="/instructors" />}
              className="gap-2"
            >
              <Users className="size-4" />
              آشنایی با اساتید
            </Button>
          </div>

          <div className="grid w-full max-w-3xl grid-cols-1 gap-3 pt-6 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs font-medium">
              <Globe className="size-4 text-primary" />
              <span>دوره‌های انگلیسی و آلمانی</span>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs font-medium">
              <ShieldCheck className="size-4 text-success" />
              <span>اساتید احرازهویت و تاییدشده</span>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs font-medium">
              <BookOpen className="size-4 text-info" />
              <span>پیش‌نمایش رایگان جلسات اول</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold sm:text-2xl">
              دوره‌های ضبط‌شده برگزیده
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              آموزش ویدیویی منظم با امکان مشاهده جلسات پیش‌نمایش قبل از ثبت‌نام
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/courses" />}
            className="gap-1 text-primary"
          >
            همه دوره‌ها
            <ArrowLeft className="size-4" />
          </Button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.slice(0, 3).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold sm:text-2xl">
              اساتید تاییدشده آکادمی
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              مدرسین مجرب با مدارک معتبر بین‌المللی CELTA، TESOL، Goethe و TestDaF
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/instructors" />}
            className="gap-1 text-primary"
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

      <section className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6">
        <div className="space-y-1">
          <Badge variant="outline" className="mb-1">
            نقشه راه پلتفرم
          </Badge>
          <h2 className="text-xl font-bold sm:text-2xl">
            امکانات در حال توسعه (به‌زودی)
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            بخش‌های بعدی پلتفرم همگام با تکمیل سرویس‌های بکند فعال خواهند شد.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {UPCOMING_MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="bg-card/70">
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <Badge variant="secondary">به‌زودی</Badge>
                  </div>
                  <CardTitle className="text-sm leading-snug">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
