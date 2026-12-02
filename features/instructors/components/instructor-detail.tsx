import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Briefcase,
  Calendar,
  Globe,
  PlayCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LANGUAGE_LABELS } from "@/types/common";
import type { InstructorProfile } from "../types/instructor.types";

export function InstructorDetail({
  instructor,
}: {
  instructor: InstructorProfile;
}) {
  return (
    <div className="space-y-8">
      <Button
        variant="ghost"
        size="sm"
        render={<Link href="/instructors" />}
        className="gap-1.5 text-muted-foreground"
      >
        <ArrowRight className="size-4" />
        بازگشت به لیست اساتید
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-primary/10 text-xl font-bold text-primary">
                {instructor.user.avatarUrl ? (
                  <Image
                    src={instructor.user.avatarUrl}
                    alt={instructor.user.fullName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  instructor.user.fullName
                    .split(" ")
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join(" ")
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold">
                    {instructor.user.fullName}
                  </h1>
                  {instructor.isVerified && (
                    <Badge
                      variant="secondary"
                      className="gap-1 bg-success/15 text-success"
                    >
                      <BadgeCheck className="size-3.5" />
                      تاییدشده
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {instructor.headline}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-base font-semibold">درباره استاد</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                {instructor.bio}
              </p>
            </div>

            {instructor.certificates && instructor.certificates.length > 0 && (
              <div className="space-y-2">
                <h2 className="flex items-center gap-2 text-base font-semibold">
                  <Award className="size-4 text-primary" />
                  مدارک و گواهینامه‌ها
                </h2>
                <div className="flex flex-wrap gap-2">
                  {instructor.certificates.map((cert) => (
                    <Badge
                      key={cert}
                      variant="outline"
                      className="px-3 py-1 font-mono text-xs"
                    >
                      {cert}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">خلاصه اطلاعات</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Globe className="size-4" />
                  زبان‌های تدریس
                </span>
                <div className="flex gap-1">
                  {instructor.languages.map((lang) => (
                    <Badge key={lang} variant="secondary">
                      {LANGUAGE_LABELS[lang]}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Briefcase className="size-4" />
                  سابقه تدریس
                </span>
                <span className="font-medium">
                  {instructor.experienceYears} سال
                </span>
              </div>

              {instructor.age !== null && (
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="size-4" />
                    سن
                  </span>
                  <span className="font-medium">{instructor.age} سال</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <PlayCircle className="size-4 text-primary" />
                ویدیوی معرفی
              </CardTitle>
            </CardHeader>
            <CardContent>
              {instructor.introVideoUrl ? (
                <video
                  controls
                  src={instructor.introVideoUrl}
                  className="w-full rounded-lg border border-border bg-muted"
                />
              ) : (
                <p className="rounded-lg border border-dashed border-border bg-muted/50 p-4 text-center text-xs text-muted-foreground">
                  ویدیوی معرفی برای این استاد هنوز بارگذاری نشده است.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
