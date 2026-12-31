import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  ClipboardCheck,
  Clock,
  Globe,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CompletePlacementRequestCard,
  getPlacementTests,
} from "@/features/placement-tests";
import { LANGUAGE_LABELS } from "@/types/common";

export const metadata: Metadata = {
  title: "تعیین سطح زبان انگلیسی (آنلاین سریع و ارزیابی کامل با استاد) | وکالین",
  description:
    "تعیین سطح زبان انگلیسی در دو مسیر: آزمون آنلاین سریع تخمینی و ارزیابی کامل مکالمه توسط استاد از طریق بله یا ایتا.",
};

export default async function PlacementTestsPage() {
  const { data: tests, isMock } = await getPlacementTests();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <ClipboardCheck className="size-3.5" />
          سیستم جامع تعیین سطح وکالین (CEFR: A1 تا C2)
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          تعیین سطح زبان — دو مسیر متناسب با نیاز شما
        </h1>
        <p className="max-w-3xl text-sm leading-7 text-muted-foreground">
          می‌توانید همین حالا با{" "}
          <strong className="text-foreground">آزمون آنلاین سریع</strong> سطح
          تخمینی گرامر، واژگان و درک مطلب خود را بسنجید، یا برای ارزیابی دقیق
          مکالمه (Speaking) و دریافت سطح تاییدشده،{" "}
          <strong className="text-foreground">
            تعیین سطح کامل با استاد (از طریق بله یا ایتا)
          </strong>{" "}
          را درخواست دهید.
        </p>
      </div>

      {/* Path A: Quick Online Placement */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="size-3 text-primary" />
                مسیر اول
              </Badge>
              <h2 className="text-xl font-extrabold">
                تعیین سطح آنلاین سریع (سطح تخمینی)
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              ارزیابی خودکار گرامر، واژگان و درک مطلب بدون نیاز به انتظار —
              نتیجه به عنوان «سطح تخمینی» ثبت می‌شود.
            </p>
          </div>
        </div>

        {isMock && process.env.NODE_ENV === "development" && (
          <div className="rounded-xl border border-primary/25 bg-primary/8 px-4 py-3 text-xs text-foreground">
            حالت توسعه: در حال نمایش آزمون‌های نمونه (سرور بک‌اند در دسترس
            نیست).
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {tests.map((test) => (
            <Card
              key={test.id}
              className="flex flex-col justify-between border-border/80 transition-all hover:border-primary/40 hover:shadow-md"
            >
              <CardHeader className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="gap-1">
                    <Globe className="size-3 text-primary" />
                    {LANGUAGE_LABELS[test.language]}
                  </Badge>
                  {test.durationMinutes && (
                    <Badge variant="outline" className="gap-1">
                      <Clock className="size-3" />
                      {test.durationMinutes} دقیقه
                    </Badge>
                  )}
                  <Badge variant="outline">سطح تخمینی</Badge>
                </div>
                <CardTitle className="text-lg font-bold">
                  {test.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-6 text-muted-foreground">
                  {test.description}
                </p>
              </CardContent>
              <CardFooter className="justify-between bg-muted/30">
                <span className="text-xs text-muted-foreground">
                  تحلیل مهارت‌ها + ثبت در کارنامه
                </span>
                <Button
                  size="sm"
                  render={<Link href={`/placement-tests/${test.slug}`} />}
                >
                  شروع آزمون سریع
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      {/* Path B: Complete Instructor-Assisted Placement */}
      <section className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="gap-1">
              <BadgeCheck className="size-3" />
              مسیر دوم
            </Badge>
            <h2 className="text-xl font-extrabold">
              تعیین سطح کامل با استاد (بله یا ایتا)
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            ارزیابی انسانی و دقیق مکالمه (Speaking) و مهارت‌های کلیدی با پیام
            صوتی و تایید نهایی استاد در کارنامه وکالین.
          </p>
        </div>

        <CompletePlacementRequestCard />
      </section>
    </div>
  );
}
