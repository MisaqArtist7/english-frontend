import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  ExternalLink,
  Globe,
  GraduationCap,
  Sparkles,
  Users,
  Video,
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
import { getLiveClassBySlug } from "@/features/live-classes";
import { CheckoutDialog } from "@/features/orders";
import { formatToman } from "@/lib/api-client";
import { LANGUAGE_LABELS } from "@/types/common";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { data } = await getLiveClassBySlug(slug);
  if (!data) return { title: "کلاس یافت نشد | آکادمی زبان" };

  return {
    title: data.metaTitle ?? `${data.title} | آکادمی زبان`,
    description: data.metaDescription ?? data.scheduleDescription,
  };
}

async function LiveClassDetailLoader({ params }: PageProps) {
  const { slug } = await params;
  const { data: item } = await getLiveClassBySlug(slug);
  if (!item) notFound();

  return (
    <div className="space-y-8">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/live-classes" />}
        className="gap-1.5 text-muted-foreground"
      >
        <ArrowRight className="size-4" />
        بازگشت به کلاس‌های آنلاین
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1">
                <Globe className="size-3 text-primary" />
                {LANGUAGE_LABELS[item.language]}
              </Badge>
              <Badge variant="outline" className="font-mono">
                سطح {item.level}
              </Badge>
              <Badge variant="outline">
                {item.classType === "group" ? "گروهی" : "خصوصی"}
              </Badge>
            </div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              {item.title}
            </h1>
          </CardHeader>

          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2 rounded-xl bg-muted/50 p-3.5">
                <GraduationCap className="size-4 text-primary" />
                <span>مدرس: {item.instructor.user.fullName}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-muted/50 p-3.5">
                <CalendarClock className="size-4 text-primary" />
                <span>{item.scheduleDescription}</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-muted/50 p-3.5">
                <Video className="size-4 text-primary" />
                <span>تعداد جلسات: {item.totalSessions} جلسه</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-muted/50 p-3.5">
                <Users className="size-4 text-primary" />
                <span>
                  ظرفیت خالی: {item.remainingCapacity} از {item.maxCapacity} نفر
                </span>
              </div>
            </div>

            {item.meetingUrl && (
              <div className="rounded-xl border border-primary/30 bg-primary/10 p-4">
                <p className="mb-2 text-xs font-bold text-foreground">
                  لینک ورود به کلاس آنلاین (فعال برای شما):
                </p>
                <Button
                  size="sm"
                  className="gap-1.5"
                  render={
                    <a
                      href={item.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                >
                  <ExternalLink className="size-4" />
                  ورود به اتاق کلاس
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader className="space-y-2">
            <CardTitle className="text-base">ثبت‌نام در کلاس آنلاین</CardTitle>
            {item.discountPercent > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground line-through">
                  {formatToman(item.price)}
                </span>
                <Badge className="bg-primary text-primary-foreground">
                  {item.discountPercent}٪ تخفیف
                </Badge>
              </div>
            )}
            <div className="text-2xl font-extrabold text-primary">
              {formatToman(item.finalPrice)}
            </div>
            {item.savingsAmount > 0 && (
              <p className="flex items-center gap-1 text-xs text-primary">
                <Sparkles className="size-3.5" />
                سود شما: {formatToman(item.savingsAmount)}
              </p>
            )}
          </CardHeader>
          <CardFooter>
            <CheckoutDialog
              orderableType="live_class"
              orderableId={item.id}
              title={item.title}
              price={item.finalPrice}
              disabled={item.isEnrolled || item.remainingCapacity === 0}
              buttonLabel={
                item.isEnrolled
                  ? "شما در این کلاس ثبت‌نام کرده‌اید"
                  : item.remainingCapacity === 0
                    ? "تکمیل ظرفیت"
                    : "ثبت‌نام در کلاس آنلاین"
              }
            />
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default function LiveClassDetailPage({ params }: PageProps) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40" />
        }
      >
        <LiveClassDetailLoader params={params} />
      </Suspense>
    </div>
  );
}
