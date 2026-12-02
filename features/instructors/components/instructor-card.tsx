import Image from "next/image";
import Link from "next/link";
import { Award, BadgeCheck, Briefcase, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LANGUAGE_LABELS } from "@/types/common";
import type { InstructorProfile } from "../types/instructor.types";

function getInitials(fullName: string) {
  return fullName
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join(" ");
}

export function InstructorCard({
  instructor,
}: {
  instructor: InstructorProfile;
}) {
  return (
    <Card className="group flex h-full flex-col justify-between border-border/80 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <div>
        <CardHeader className="gap-3.5">
          <div className="flex items-start gap-3.5">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border border-border bg-primary/10">
              {instructor.user.avatarUrl ? (
                <Image
                  src={instructor.user.avatarUrl}
                  alt={instructor.user.fullName}
                  fill
                  sizes="64px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-base font-bold text-primary">
                  {getInitials(instructor.user.fullName)}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5">
                <CardTitle className="truncate text-base font-bold transition-colors group-hover:text-primary">
                  <Link href={`/instructors/${instructor.slug}`}>
                    {instructor.user.fullName}
                  </Link>
                </CardTitle>
                {instructor.isVerified && (
                  <BadgeCheck
                    className="size-4 shrink-0 text-primary"
                    aria-label="استاد تاییدشده"
                  />
                )}
              </div>
              <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                {instructor.headline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {instructor.languages.map((lang) => (
              <Badge key={lang} variant="secondary" className="gap-1">
                <Globe className="size-3 text-primary" />
                {LANGUAGE_LABELS[lang]}
              </Badge>
            ))}
            <Badge variant="outline" className="gap-1">
              <Briefcase className="size-3" />
              {instructor.experienceYears} سال سابقه
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-1">
          <p className="line-clamp-3 text-xs leading-6 text-muted-foreground sm:text-sm">
            {instructor.bio}
          </p>

          {instructor.certificates && instructor.certificates.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Award className="size-3.5 text-primary" />
              {instructor.certificates.map((cert) => (
                <Badge
                  key={cert}
                  variant="outline"
                  className="font-mono text-[11px]"
                >
                  {cert}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </div>

      <CardFooter className="justify-between bg-muted/30">
        <span className="text-xs text-muted-foreground">
          {instructor.age ? `${instructor.age} ساله` : "استاد تاییدشده"}
        </span>
        <Button
          variant="outline"
          size="sm"
          render={<Link href={`/instructors/${instructor.slug}`} />}
        >
          مشاهده پروفایل
        </Button>
      </CardFooter>
    </Card>
  );
}
