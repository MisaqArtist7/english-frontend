import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileDown,
  Globe,
  GraduationCap,
  Lock,
  PlayCircle,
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
import { CommentsSection } from "@/features/comments";
import { CheckoutDialog } from "@/features/orders";
import { formatToman } from "@/lib/api-client";
import { LANGUAGE_LABELS } from "@/types/common";
import type { CourseDetail as CourseDetailType } from "../types/course.types";

export function CourseDetail({ course }: { course: CourseDetailType }) {
  const hasDiscount = course.discountPercent > 0;
  const totalMinutes = course.lessons.reduce(
    (sum, lesson) => sum + lesson.durationMinutes,
    0,
  );

  return (
    <div className="space-y-8">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/courses" />}
        className="gap-1.5 text-muted-foreground"
      >
        <ArrowRight className="size-4" />
        بازگشت به لیست دوره‌ها
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="overflow-hidden pt-0">
            {course.thumbnailUrl && (
              <div className="relative aspect-21/9 w-full border-b border-border bg-accent/40">
                <Image
                  src={course.thumbnailUrl}
                  alt={course.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  priority
                  className="object-cover"
                />
              </div>
            )}
            <CardHeader className="space-y-3 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="gap-1">
                  <Globe className="size-3" />
                  {LANGUAGE_LABELS[course.language]}
                </Badge>
                <Badge variant="secondary" className="font-mono">
                  سطح {course.level}
                </Badge>
                {course.isEnrolled && (
                  <Badge className="gap-1 bg-success text-success-foreground">
                    <CheckCircle2 className="size-3" />
                    ثبت‌نام شده
                  </Badge>
                )}
              </div>

              <h1 className="text-2xl font-bold leading-snug sm:text-3xl">
                {course.title}
              </h1>

              <p className="text-sm leading-7 text-muted-foreground">
                {course.description}
              </p>
            </CardHeader>

            <CardContent className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
              <Link
                href={`/instructors/${course.instructor.slug}`}
                className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
              >
                <GraduationCap className="size-4 text-primary" />
                مدرس: {course.instructor.user.fullName}
              </Link>
              <span className="flex items-center gap-1">
                <PlayCircle className="size-4" />
                {course.lessons.length} جلسه
              </span>
              <span className="flex items-center gap-1">
                <Clock className="size-4" />
                {totalMinutes} دقیقه آموزش
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">سرفصل و جلسات دوره</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {course.lessons.map((lesson, idx) => (
                <div
                  key={lesson.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={
                        lesson.isLocked
                          ? "flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                          : "flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                      }
                    >
                      {lesson.isLocked ? (
                        <Lock className="size-4" />
                      ) : (
                        <PlayCircle className="size-4" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">
                          {idx + 1}. {lesson.title}
                        </span>
                        {lesson.isFreePreview && (
                          <Badge
                            variant="secondary"
                            className="bg-success/15 text-success"
                          >
                            پیش‌نمایش رایگان
                          </Badge>
                        )}
                      </div>
                      {lesson.description && (
                        <p className="text-xs text-muted-foreground">
                          {lesson.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-xs text-muted-foreground">
                      {lesson.durationMinutes} دقیقه
                    </span>
                    {!lesson.isLocked && lesson.attachmentUrl && (
                      <Badge variant="outline" className="gap-1">
                        <FileDown className="size-3" />
                        جزوه
                      </Badge>
                    )}
                    <Badge variant={lesson.isLocked ? "outline" : "default"}>
                      {lesson.isLocked ? "قفل شده" : "قابل مشاهده"}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <CommentsSection commentableType="course" commentableId={course.id} />
        </div>

        <div className="space-y-4">
          <Card className="sticky top-20">
            <CardHeader className="space-y-2">
              <CardTitle className="text-base">ثبت‌نام در دوره</CardTitle>
              {hasDiscount && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground line-through">
                    {formatToman(course.price)}
                  </span>
                  <Badge className="bg-success text-success-foreground">
                    {course.discountPercent}٪ تخفیف
                  </Badge>
                </div>
              )}
              <div className="text-2xl font-bold text-foreground">
                {formatToman(course.finalPrice)}
              </div>
              {hasDiscount && (
                <p className="flex items-center gap-1 text-xs text-success">
                  <Sparkles className="size-3.5" />
                  سود شما: {formatToman(course.savingsAmount)}
                </p>
              )}
            </CardHeader>

            <CardContent className="space-y-2 text-xs text-muted-foreground">
              <p>• دسترسی دائمی به ویدیوها و فایل‌های ضمیمه پس از ثبت‌نام</p>
              <p>• پرداخت کارت‌به‌کارت و درگاه آنلاین (به‌زودی با تکمیل بکند)</p>
            </CardContent>

            <CardFooter className="flex-col gap-2">
              <CheckoutDialog
                orderableType="course"
                orderableId={course.id}
                title={course.title}
                price={course.finalPrice}
                disabled={course.isEnrolled}
                buttonLabel={
                  course.isEnrolled
                    ? "شما در این دوره ثبت‌نام کرده‌اید"
                    : "ثبت‌نام و شروع یادگیری"
                }
              />
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
